"use client";

import { useMemo, useState } from "react";
import type { Album } from "@/lib/albums";
import { useColectie, type AlbumColectie } from "@/store/colectie";
import GrilaSortabila from "@/components/GrilaSortabila";

// ---------- Sortare ----------

type Sortare = "manual" | "adaugare" | "titlu" | "artist" | "an";

const OPTIUNI_SORTARE: { id: Sortare; eticheta: string }[] = [
  { id: "manual", eticheta: "Ordinea mea" },
  { id: "adaugare", eticheta: "Adăugate recent" },
  { id: "titlu", eticheta: "Titlu (A–Z)" },
  { id: "artist", eticheta: "Artist (A–Z)" },
  { id: "an", eticheta: "Anul lansării (nou → vechi)" },
];

// „an necunoscut” nu e număr, așa că îl trimitem la final.
function anNumeric(an: string): number {
  const n = parseInt(an, 10);
  return Number.isNaN(n) ? -Infinity : n;
}

function comparator(sortare: Exclude<Sortare, "manual">) {
  return (a: AlbumColectie, b: AlbumColectie) => {
    switch (sortare) {
      case "adaugare":
        return b.adaugatLa - a.adaugatLa;
      case "titlu":
        return a.album.titlu.localeCompare(b.album.titlu, "ro");
      case "artist":
        return (
          a.album.artist.localeCompare(b.album.artist, "ro") ||
          a.album.titlu.localeCompare(b.album.titlu, "ro")
        );
      case "an":
        return anNumeric(b.an) - anNumeric(a.an);
    }
  };
}

// Caută fără să țină cont de majuscule și diacritice („sigur ros” găsește „Sigur Rós”).
function normalizeaza(text: string): string {
  return text.toLocaleLowerCase("ro").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// ---------- Componenta ----------

type ToateAlbumeleProps = {
  onDeschide: (album: Album) => void;
};

// Toate albumele din colecție: căutare locală, sortare, filtre și „Ordinea mea”.
export default function ToateAlbumele({ onDeschide }: ToateAlbumeleProps) {
  const colectie = useColectie((s) => s.colectie);
  const ordine = useColectie((s) => s.ordine);
  const rafturi = useColectie((s) => s.rafturi);
  const reordoneazaColectie = useColectie((s) => s.reordoneazaColectie);

  const [cautare, setCautare] = useState("");
  const [sortare, setSortare] = useState<Sortare>("manual");
  const [gen, setGen] = useState("");
  const [raftId, setRaftId] = useState("");

  // Genurile existente în colecție, pentru lista de filtrare.
  const genuri = useMemo(
    () =>
      [...new Set(Object.values(colectie).map((el) => el.gen))].sort((a, b) =>
        a.localeCompare(b, "ro")
      ),
    [colectie]
  );

  // Dacă raftul ales a fost șters între timp, ignorăm filtrul.
  const raftFiltru = rafturi.find((r) => r.id === raftId);
  const totalAlbume = ordine.length;

  // Pipeline-ul: ordine manuală → căutare → filtre → sortare.
  const elemente = useMemo(() => {
    const text = normalizeaza(cautare.trim());

    let lista = ordine.map((id) => colectie[id]).filter(Boolean);

    if (text) {
      lista = lista.filter(
        (el) =>
          normalizeaza(el.album.titlu).includes(text) ||
          normalizeaza(el.album.artist).includes(text)
      );
    }
    if (gen) lista = lista.filter((el) => el.gen === gen);
    if (raftFiltru) lista = lista.filter((el) => raftFiltru.albumIds.includes(el.album.id));

    if (sortare !== "manual") lista = [...lista].sort(comparator(sortare));
    return lista;
  }, [ordine, colectie, cautare, gen, raftFiltru, sortare]);

  const areFiltre = cautare.trim() !== "" || gen !== "" || raftFiltru !== undefined;
  // Rearanjarea are sens doar când vezi toată colecția în ordinea ta.
  const poateRearanja = sortare === "manual" && !areFiltre && elemente.length > 1;

  function reseteazaFiltrele() {
    setCautare("");
    setGen("");
    setRaftId("");
  }

  // ---------- Randare ----------

  if (totalAlbume === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 text-center py-24 text-[#8a7a63]">
        <div className="text-4xl">💿</div>
        <div className="font-semibold text-[#2b2118]">Colecția ta e încă goală</div>
        <div className="text-sm max-w-xs">
          Caută un album în Descoperă, deschide-l și apasă „Adaugă în colecție”.
        </div>
      </div>
    );
  }

  const stilSelect =
    "px-3 py-2.5 rounded-xl border border-[#dacbaa] bg-white text-sm text-[#2b2118] cursor-pointer";

  return (
    <div className="flex flex-col gap-4 min-h-0 h-full">
      {/* Bara de unelte */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={cautare}
          onChange={(e) => setCautare(e.target.value)}
          placeholder="Caută în colecție după titlu sau artist"
          className="flex-grow min-w-[220px] px-4 py-2.5 rounded-xl border border-[#dacbaa] bg-white text-sm text-[#2b2118]"
        />

        <select
          value={sortare}
          onChange={(e) => setSortare(e.target.value as Sortare)}
          aria-label="Sortare"
          className={stilSelect}
        >
          {OPTIUNI_SORTARE.map((o) => (
            <option key={o.id} value={o.id}>
              {o.eticheta}
            </option>
          ))}
        </select>

        <select
          value={gen}
          onChange={(e) => setGen(e.target.value)}
          aria-label="Filtrează după gen"
          className={stilSelect}
        >
          <option value="">Toate genurile</option>
          {genuri.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        {rafturi.length > 0 && (
          <select
            value={raftFiltru ? raftId : ""}
            onChange={(e) => setRaftId(e.target.value)}
            aria-label="Filtrează după raft"
            className={stilSelect}
          >
            <option value="">Toate rafturile</option>
            {rafturi.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nume}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Numărul de albume + indicii */}
      <div className="flex items-center justify-between gap-4 text-sm text-[#8a7a63]">
        <span>
          {areFiltre
            ? `${elemente.length} din ${totalAlbume} albume`
            : `${totalAlbume} ${totalAlbume === 1 ? "album" : "albume"} în colecție`}
        </span>
        {sortare === "manual" && totalAlbume > 1 && (
          <span className="text-xs">
            {areFiltre
              ? "Șterge căutarea și filtrele ca să poți rearanja"
              : "Trage copertele ca să le aranjezi"}
          </span>
        )}
      </div>

      {elemente.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-sm text-[#8a7a63]">
          <div>Niciun album din colecție nu se potrivește.</div>
          <button
            onClick={reseteazaFiltrele}
            className="px-4 py-2 rounded-lg border border-[#dacbaa] bg-white text-[#6e4227] font-semibold"
          >
            Resetează filtrele
          </button>
        </div>
      ) : (
        <GrilaSortabila
          albume={elemente.map((el) => el.album)}
          activ={poateRearanja}
          onReordoneaza={reordoneazaColectie}
          onDeschide={onDeschide}
        />
      )}
    </div>
  );
}