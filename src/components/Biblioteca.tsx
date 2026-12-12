"use client";

import { useState } from "react";
import type { Album } from "@/lib/albums";
import { useColectie, type Raft } from "@/store/colectie";
import { PERETE_LEMN, SCANDURA, TEXT_PE_LEMN, TEXT_PE_LEMN_STINS } from "@/lib/lemn";

type BibliotecaProps = {
  onDeschideRaft: (raftId: string) => void;
  onDeschideAlbum: (album: Album) => void;
};

// Vederea „Rafturi”: un corp de bibliotecă cu câte o poliță pentru fiecare raft.
export default function Biblioteca({ onDeschideRaft, onDeschideAlbum }: BibliotecaProps) {
  const rafturi = useColectie((s) => s.rafturi);

  return (
    <div className="h-full overflow-y-auto pr-1 pb-4">
      <div className="rounded-2xl p-6 pt-5 flex flex-col gap-7" style={PERETE_LEMN}>
        {rafturi.map((raft) => (
          <Polita
            key={raft.id}
            raft={raft}
            onDeschideRaft={() => onDeschideRaft(raft.id)}
            onDeschideAlbum={onDeschideAlbum}
          />
        ))}

        <PolitaNoua primulRaft={rafturi.length === 0} />
      </div>
    </div>
  );
}

// ---------- O poliță ----------

type PolitaProps = {
  raft: Raft;
  onDeschideRaft: () => void;
  onDeschideAlbum: (album: Album) => void;
};

function Polita({ raft, onDeschideRaft, onDeschideAlbum }: PolitaProps) {
  const colectie = useColectie((s) => s.colectie);
  // Raftul ține doar ID-uri; albumele propriu-zise le luăm din colecție.
  const albume = raft.albumIds.map((id) => colectie[id]?.album).filter((a): a is Album => !!a);

  return (
    <section className="animate-[aparitie_0.35s_ease-out]">
      {/* Eticheta raftului */}
      <div className="flex items-baseline justify-between gap-4 mb-3 px-1">
        <button onClick={onDeschideRaft} className="group text-left min-w-0">
          <span
            className="font-semibold text-base group-hover:underline underline-offset-4 decoration-1"
            style={{ color: TEXT_PE_LEMN }}
          >
            {raft.nume}
          </span>
          <span className="ml-2 text-xs" style={{ color: TEXT_PE_LEMN_STINS }}>
            {albume.length} {albume.length === 1 ? "album" : "albume"}
          </span>
          {raft.descriere && (
            <span className="block text-xs truncate" style={{ color: TEXT_PE_LEMN_STINS }}>
              {raft.descriere}
            </span>
          )}
        </button>
        <button
          onClick={onDeschideRaft}
          className="flex-shrink-0 text-xs font-semibold rounded-full px-3 py-1 transition-colors hover:bg-white/10"
          style={{ color: TEXT_PE_LEMN_STINS }}
        >
          Deschide →
        </button>
      </div>

      {/* Copertele, „în picioare” pe poliță */}
      <div className="flex items-end gap-3 overflow-x-auto px-2 pt-2 min-h-[124px]">
        {albume.length === 0 ? (
          <button
            onClick={onDeschideRaft}
            className="self-center w-full text-center text-xs py-8"
            style={{ color: TEXT_PE_LEMN_STINS }}
          >
            Raft gol — deschide-l ca să adaugi albume
          </button>
        ) : (
          albume.map((album) => (
            <button
              key={album.id}
              onClick={() => onDeschideAlbum(album)}
              title={`${album.titlu} — ${album.artist}`}
              className="flex-shrink-0 w-[110px] transition-transform duration-200 hover:-translate-y-2"
            >
              <img
                src={album.coverUrl}
                alt={album.titlu}
                className="w-[110px] h-[110px] object-cover rounded-[3px]"
                style={{ boxShadow: "0 6px 10px rgba(0,0,0,0.45), 0 0 0 1px rgba(0,0,0,0.25)" }}
              />
            </button>
          ))
        )}
      </div>

      {/* Scândura */}
      <div style={SCANDURA} />
    </section>
  );
}

// ---------- Poliță goală pentru un raft nou ----------

function PolitaNoua({ primulRaft }: { primulRaft: boolean }) {
  const creeazaRaft = useColectie((s) => s.creeazaRaft);
  const [deschis, setDeschis] = useState(false);
  const [nume, setNume] = useState("");
  const [descriere, setDescriere] = useState("");

  function inchide() {
    setDeschis(false);
    setNume("");
    setDescriere("");
  }

  function creeaza(e: React.FormEvent) {
    e.preventDefault();
    if (creeazaRaft(nume, descriere)) inchide();
  }

  return (
    <section>
      {!deschis ? (
        <button
          onClick={() => setDeschis(true)}
          className="w-full rounded-xl border-2 border-dashed py-8 flex flex-col items-center gap-1 transition-colors hover:bg-white/5"
          style={{ borderColor: "rgba(201,181,150,0.45)", color: TEXT_PE_LEMN_STINS }}
        >
          <span className="text-2xl leading-none">+</span>
          <span className="text-sm font-semibold">Raft nou</span>
          {primulRaft && (
            <span className="text-xs opacity-80">
              Organizează-ți colecția pe rafturi: „Late Night”, „90s Records”...
            </span>
          )}
        </button>
      ) : (
        <form
          onSubmit={creeaza}
          className="rounded-xl p-4 flex flex-col gap-3 animate-[aparitie_0.25s_ease-out]"
          style={{ background: "rgba(244,238,225,0.96)" }}
        >
          <input
            autoFocus
            value={nume}
            onChange={(e) => setNume(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && inchide()}
            placeholder="Numele raftului (ex: Late Night Listening)"
            maxLength={60}
            className="px-3 py-2.5 rounded-lg border border-[#dacbaa] bg-white text-sm text-[#2b2118]"
          />
          <input
            value={descriere}
            onChange={(e) => setDescriere(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && inchide()}
            placeholder="Descriere (opțional)"
            maxLength={140}
            className="px-3 py-2.5 rounded-lg border border-[#dacbaa] bg-white text-sm text-[#2b2118]"
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={inchide}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-[#6e4227]"
            >
              Anulează
            </button>
            <button
              type="submit"
              disabled={!nume.trim()}
              className="px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-40"
              style={{ background: "#6e4227", color: "#f4eee1" }}
            >
              Creează raftul
            </button>
          </div>
        </form>
      )}
    </section>
  );
}