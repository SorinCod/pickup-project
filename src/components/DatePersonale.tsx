"use client";

import { useEffect, useRef, useState } from "react";
import { useColectie } from "@/store/colectie";

type DatePersonaleProps = {
  albumId: string;
};

// Coloana din fișa albumului cu datele tale: rating, rafturi și notițe.
// Apare doar pentru albumele din colecție.
export default function DatePersonale({ albumId }: DatePersonaleProps) {
  return (
    <div className="flex flex-col gap-6 w-[320px] animate-[aparitie_0.3s_ease-out]">
      <Rating albumId={albumId} />
      <RafturiAlbum albumId={albumId} />
      <Notite albumId={albumId} />
    </div>
  );
}

function Titlu({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slab mb-2.5">
      {children}
    </div>
  );
}

// ---------- Rating 1–5 stele ----------

function Rating({ albumId }: { albumId: string }) {
  const rating = useColectie((s) => s.colectie[albumId]?.rating ?? null);
  const seteazaRating = useColectie((s) => s.seteazaRating);
  // Steaua peste care e mouse-ul: arătăm dinainte cum ar arăta ratingul.
  const [hover, setHover] = useState<number | null>(null);

  const afisat = hover ?? rating ?? 0;

  return (
    <section>
      <Titlu>Ratingul meu</Titlu>
      <div className="flex items-center gap-3">
        <div className="flex" onMouseLeave={() => setHover(null)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onMouseEnter={() => setHover(n)}
              // Click pe steaua deja aleasă = șterge ratingul.
              onClick={() => seteazaRating(albumId, rating === n ? null : n)}
              aria-label={`${n} ${n === 1 ? "stea" : "stele"}`}
              aria-pressed={rating === n}
              className="p-0.5 transition-transform hover:scale-110"
            >
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                <path
                  d="M12 2.8l2.83 5.73 6.32.92-4.57 4.46 1.08 6.3L12 17.24l-5.66 2.97 1.08-6.3L2.85 9.45l6.32-.92L12 2.8z"
                  fill={n <= afisat ? "var(--color-chihlimbar)" : "transparent"}
                  stroke={n <= afisat ? "var(--color-chihlimbar)" : "var(--color-slab)"}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ))}
        </div>
        {rating !== null ? (
          <button
            onClick={() => seteazaRating(albumId, null)}
            className="text-xs text-slab underline underline-offset-2 hover:text-crem"
          >
            Șterge
          </button>
        ) : (
          <span className="text-xs text-slab">Nenotat</span>
        )}
      </div>
    </section>
  );
}

// ---------- Rafturile pe care stă albumul ----------

function RafturiAlbum({ albumId }: { albumId: string }) {
  const rafturi = useColectie((s) => s.rafturi);
  const adaugaInRaft = useColectie((s) => s.adaugaInRaft);
  const eliminaDinRaft = useColectie((s) => s.eliminaDinRaft);
  const creeazaRaft = useColectie((s) => s.creeazaRaft);

  const [numeNou, setNumeNou] = useState("");
  const [creeaza, setCreeaza] = useState(false);

  function creeazaSiAdauga(e: React.FormEvent) {
    e.preventDefault();
    const id = creeazaRaft(numeNou);
    if (id) {
      // Raftul nou creat din fișă primește direct albumul.
      adaugaInRaft(id, albumId);
      setNumeNou("");
      setCreeaza(false);
    }
  }

  return (
    <section>
      <Titlu>Pe rafturi</Titlu>

      {rafturi.length > 0 && (
        <div className="flex flex-col gap-1 max-h-[150px] overflow-y-auto pr-1 mb-2">
          {rafturi.map((raft) => {
            const pePolita = raft.albumIds.includes(albumId);
            return (
              <label
                key={raft.id}
                className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 cursor-pointer transition-colors hover:bg-panou-inalt"
              >
                <input
                  type="checkbox"
                  checked={pePolita}
                  onChange={() =>
                    pePolita ? eliminaDinRaft(raft.id, albumId) : adaugaInRaft(raft.id, albumId)
                  }
                  className="w-4 h-4 accent-chihlimbar cursor-pointer"
                />
                <span className="text-sm text-crem truncate flex-1">{raft.nume}</span>
                <span className="font-mono text-[11px] text-slab">{raft.albumIds.length}</span>
              </label>
            );
          })}
        </div>
      )}

      {creeaza ? (
        <form onSubmit={creeazaSiAdauga} className="flex gap-2">
          <input
            autoFocus
            value={numeNou}
            onChange={(e) => setNumeNou(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setCreeaza(false)}
            placeholder="Numele raftului nou"
            maxLength={60}
            className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-linie bg-fundal text-sm text-crem shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)]"
          />
          <button
            type="submit"
            disabled={!numeNou.trim()}
            className="px-3 py-2 rounded-lg text-sm font-semibold disabled:opacity-40"
            style={{ background: "var(--color-chihlimbar)", color: "var(--color-pe-chihlimbar)" }}
          >
            Creează
          </button>
        </form>
      ) : (
        <button
          onClick={() => setCreeaza(true)}
          className="text-sm font-semibold text-chihlimbar px-2 py-1 rounded-lg hover:bg-panou-inalt"
        >
          + Raft nou{rafturi.length === 0 && " pentru acest album"}
        </button>
      )}
    </section>
  );
}

// ---------- Notițe cu salvare automată ----------

const INTARZIERE_SALVARE = 600; // ms după ultima tastă

function Notite({ albumId }: { albumId: string }) {
  const salvate = useColectie((s) => s.colectie[albumId]?.notite ?? "");
  const seteazaNotite = useColectie((s) => s.seteazaNotite);

  // Textul din câmp trăiește local, ca tastarea să fie instantanee;
  // în store ajunge doar după o pauză (debounce), nu la fiecare literă.
  const [text, setText] = useState(salvate);

  // Ținem minte ultimul text nesalvat, ca să-l putem salva și dacă fișa
  // se închide înainte să treacă pauza.
  const deSalvat = useRef<string | null>(null);

  useEffect(() => {
    if (text === salvate) return;
    deSalvat.current = text;
    const timer = setTimeout(() => {
      seteazaNotite(albumId, text);
      deSalvat.current = null;
    }, INTARZIERE_SALVARE);
    return () => clearTimeout(timer);
  }, [text, salvate, albumId, seteazaNotite]);

  // La închiderea fișei: salvăm ce n-a apucat să se salveze.
  useEffect(() => {
    const ref = deSalvat;
    return () => {
      if (ref.current !== null) seteazaNotite(albumId, ref.current);
    };
  }, [albumId, seteazaNotite]);

  const status = text === salvate ? (text ? "Salvat ✓" : "") : "Se salvează...";

  return (
    <section>
      <div className="flex items-baseline justify-between">
        <Titlu>Notițele mele</Titlu>
        <span className="text-[11px] text-slab">{status}</span>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Impresii, amintiri, piesele preferate..."
        rows={6}
        maxLength={2000}
        className="w-full resize-none px-3 py-2.5 rounded-xl border border-linie bg-fundal text-sm text-crem leading-relaxed shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)]"
      />
    </section>
  );
}