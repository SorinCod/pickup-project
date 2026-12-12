import { useEffect, useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Album } from "@/lib/albums";

// ---------- Tipuri ----------

export type AlbumColectie = {
  album: Album; // titlu, artist, copertă
  an: string; // salvate la adăugare, ca sortarea și filtrarea să meargă local
  gen: string;
  adaugatLa: number; // Date.now()
  rating: number | null; // 1–5, sau null dacă nu e notat
  notite: string;
};

export type Raft = {
  id: string;
  nume: string;
  descriere: string;
  albumIds: string[]; // doar referințe; ordinea din array = ordinea de pe raft
  creatLa: number;
};

type StareColectie = {
  colectie: Record<string, AlbumColectie>; // cheia = ID-ul albumului => fără duplicate
  ordine: string[]; // ID-urile din colecție, în ordinea aranjată manual („Ordinea mea”)
  rafturi: Raft[];

  // Colecție
  adaugaInColectie: (album: Album, detalii: { an: string; gen: string }) => void;
  eliminaDinColectie: (albumId: string) => void;
  seteazaRating: (albumId: string, rating: number | null) => void;
  seteazaNotite: (albumId: string, notite: string) => void;
  reordoneazaColectie: (albumId: string, inLoculLui: string) => void;

  // Rafturi
  creeazaRaft: (nume: string, descriere?: string) => string | null;
  redenumesteRaft: (raftId: string, nume: string) => void;
  seteazaDescriereRaft: (raftId: string, descriere: string) => void;
  stergeRaft: (raftId: string) => void;

  // Albume pe rafturi
  adaugaInRaft: (raftId: string, albumId: string) => void;
  eliminaDinRaft: (raftId: string, albumId: string) => void;
  mutaIntreRafturi: (albumId: string, dinRaftId: string, inRaftId: string, index?: number) => void;
  reordoneazaRaft: (raftId: string, dinIndex: number, inIndex: number) => void;
};

// Partea din stare care se salvează (fără funcții).
type DateSalvate = Pick<StareColectie, "colectie" | "ordine" | "rafturi">;

// ---------- Reguli de integritate ----------

// Repară datele citite din localStorage: scoate referințele către albume
// inexistente și duplicatele de pe același raft. Rulează la fiecare încărcare,
// așa că o stare „stricată” (editată de mână, versiune veche) nu ajunge în aplicație.
// La prima vizită nu există nimic salvat, iar `date` vine undefined.
function curata(date: Partial<DateSalvate> | undefined): DateSalvate {
  const colectie = date?.colectie ?? {};

  // Ordinea manuală trebuie să conțină exact albumele din colecție, fiecare o dată.
  // Albumele care lipsesc din ea (ex: date salvate înainte să existe „Ordinea mea”)
  // se adaugă la final, în ordinea în care au fost adăugate în colecție.
  const ordine = [...new Set(date?.ordine ?? [])].filter((id) => id in colectie);
  const lipsa = Object.values(colectie)
    .filter((el) => !ordine.includes(el.album.id))
    .sort((a, b) => a.adaugatLa - b.adaugatLa)
    .map((el) => el.album.id);

  const rafturi = (date?.rafturi ?? []).map((raft) => ({
    ...raft,
    albumIds: [...new Set(raft.albumIds)].filter((id) => id in colectie),
  }));
  return { colectie, ordine: [...ordine, ...lipsa], rafturi };
}

// ---------- Store ----------

export const useColectie = create<StareColectie>()(
  persist(
    (set, get) => ({
      colectie: {},
      ordine: [],
      rafturi: [],

      adaugaInColectie: (album, { an, gen }) => {
        if (get().colectie[album.id]) return; // deja în colecție
        set((s) => ({
          colectie: {
            ...s.colectie,
            [album.id]: { album, an, gen, adaugatLa: Date.now(), rating: null, notite: "" },
          },
          ordine: [...s.ordine, album.id], // albumul nou merge la finalul ordinii manuale
        }));
      },

      // Scoate albumul din colecție ȘI din toate rafturile.
      eliminaDinColectie: (albumId) =>
        set((s) => {
          if (!s.colectie[albumId]) return s;
          const colectie = { ...s.colectie };
          delete colectie[albumId];
          const rafturi = s.rafturi.map((r) =>
            r.albumIds.includes(albumId)
              ? { ...r, albumIds: r.albumIds.filter((id) => id !== albumId) }
              : r
          );
          const ordine = s.ordine.filter((id) => id !== albumId);
          return { colectie, ordine, rafturi };
        }),

      seteazaRating: (albumId, rating) =>
        set((s) => {
          const element = s.colectie[albumId];
          if (!element) return s;
          const valid = rating === null ? null : Math.min(5, Math.max(1, Math.round(rating)));
          return { colectie: { ...s.colectie, [albumId]: { ...element, rating: valid } } };
        }),

      seteazaNotite: (albumId, notite) =>
        set((s) => {
          const element = s.colectie[albumId];
          if (!element) return s;
          return { colectie: { ...s.colectie, [albumId]: { ...element, notite } } };
        }),

      // Mută albumul `albumId` pe poziția unde se află acum `inLoculLui`
      // (exact ce raportează drag & drop-ul: „l-am lăsat peste albumul X”).
      reordoneazaColectie: (albumId, inLoculLui) =>
        set((s) => {
          const din = s.ordine.indexOf(albumId);
          const spre = s.ordine.indexOf(inLoculLui);
          if (din === -1 || spre === -1 || din === spre) return s;
          const ordine = [...s.ordine];
          ordine.splice(din, 1);
          ordine.splice(spre, 0, albumId);
          return { ordine };
        }),

      creeazaRaft: (nume, descriere = "") => {
        const numeCurat = nume.trim();
        if (!numeCurat) return null;
        const id = crypto.randomUUID();
        set((s) => ({
          rafturi: [
            ...s.rafturi,
            { id, nume: numeCurat, descriere: descriere.trim(), albumIds: [], creatLa: Date.now() },
          ],
        }));
        return id;
      },

      redenumesteRaft: (raftId, nume) => {
        const numeCurat = nume.trim();
        if (!numeCurat) return;
        set((s) => ({
          rafturi: s.rafturi.map((r) => (r.id === raftId ? { ...r, nume: numeCurat } : r)),
        }));
      },

      seteazaDescriereRaft: (raftId, descriere) =>
        set((s) => ({
          rafturi: s.rafturi.map((r) =>
            r.id === raftId ? { ...r, descriere: descriere.trim() } : r
          ),
        })),

      // Șterge doar raftul; albumele rămân în colecție.
      stergeRaft: (raftId) =>
        set((s) => ({ rafturi: s.rafturi.filter((r) => r.id !== raftId) })),

      adaugaInRaft: (raftId, albumId) =>
        set((s) => {
          if (!s.colectie[albumId]) return s; // doar albume din colecție
          return {
            rafturi: s.rafturi.map((r) =>
              r.id === raftId && !r.albumIds.includes(albumId)
                ? { ...r, albumIds: [...r.albumIds, albumId] }
                : r
            ),
          };
        }),

      eliminaDinRaft: (raftId, albumId) =>
        set((s) => ({
          rafturi: s.rafturi.map((r) =>
            r.id === raftId ? { ...r, albumIds: r.albumIds.filter((id) => id !== albumId) } : r
          ),
        })),

      // Mutare = scoate din raftul sursă + pune în raftul destinație (la poziția dată).
      // Dacă albumul e deja pe raftul destinație, doar îl scoate din sursă.
      mutaIntreRafturi: (albumId, dinRaftId, inRaftId, index) =>
        set((s) => {
          if (dinRaftId === inRaftId || !s.colectie[albumId]) return s;
          return {
            rafturi: s.rafturi.map((r) => {
              if (r.id === dinRaftId) {
                return { ...r, albumIds: r.albumIds.filter((id) => id !== albumId) };
              }
              if (r.id === inRaftId && !r.albumIds.includes(albumId)) {
                const albumIds = [...r.albumIds];
                const poz = index === undefined ? albumIds.length : Math.max(0, Math.min(index, albumIds.length));
                albumIds.splice(poz, 0, albumId);
                return { ...r, albumIds };
              }
              return r;
            }),
          };
        }),

      reordoneazaRaft: (raftId, dinIndex, inIndex) =>
        set((s) => ({
          rafturi: s.rafturi.map((r) => {
            if (r.id !== raftId) return r;
            const albumIds = [...r.albumIds];
            if (dinIndex < 0 || dinIndex >= albumIds.length) return r;
            const [mutat] = albumIds.splice(dinIndex, 1);
            albumIds.splice(Math.max(0, Math.min(inIndex, albumIds.length)), 0, mutat);
            return { ...r, albumIds };
          }),
        })),
    }),
    {
      name: "pickup-colectie", // cheia din localStorage
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s): DateSalvate => ({
        colectie: s.colectie,
        ordine: s.ordine,
        rafturi: s.rafturi,
      }),
      merge: (salvat, curent) => ({ ...curent, ...curata(salvat as Partial<DateSalvate> | undefined) }),
      // Nu citim din localStorage automat: serverul Next.js nu are localStorage,
      // iar o diferență între HTML-ul de pe server și primul render din browser
      // dă eroare de hidratare. Citim manual, după montare (vezi useHidratareColectie).
      skipHydration: true,
    }
  )
);

// ---------- Hidratare ----------

// Se apelează o singură dată, în page.tsx. Întoarce true după ce colecția
// a fost încărcată din localStorage, ca UI-ul să nu arate „colecție goală” o fracțiune de secundă.
//
// useSyncExternalStore e hook-ul React pentru stare care trăiește în afara React-ului
// (aici: „s-a terminat încărcarea din localStorage?”). Pe server răspunde mereu false,
// unde nu există localStorage (și nici useColectie.persist).
export function useHidratareColectie(): boolean {
  const gata = useSyncExternalStore(
    (anunta) => useColectie.persist.onFinishHydration(anunta),
    () => useColectie.persist.hasHydrated(),
    () => false
  );

  useEffect(() => {
    // useEffect rulează doar în browser: aici pornim citirea din localStorage.
    if (!useColectie.persist.hasHydrated()) useColectie.persist.rehydrate();
  }, []);

  return gata;
}