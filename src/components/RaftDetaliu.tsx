"use client";

import { useRef, useState } from "react";
import type { Album } from "@/lib/albums";
import { useColectie } from "@/store/colectie";
import GrilaSortabila from "@/components/GrilaSortabila";
import { PERETE_LEMN, SCANDURA, TEXT_PE_LEMN, TEXT_PE_LEMN_STINS } from "@/lib/lemn";

type RaftDetaliuProps = {
  raftId: string;
  onInapoi: () => void;
  onDeschideAlbum: (album: Album) => void;
};

// Un singur raft, deschis: redenumire, descriere, ștergere, adăugare/scoatere și rearanjare.
export default function RaftDetaliu({ raftId, onInapoi, onDeschideAlbum }: RaftDetaliuProps) {
  const raft = useColectie((s) => s.rafturi.find((r) => r.id === raftId));
  const colectie = useColectie((s) => s.colectie);
  const ordine = useColectie((s) => s.ordine);
  const redenumesteRaft = useColectie((s) => s.redenumesteRaft);
  const seteazaDescriereRaft = useColectie((s) => s.seteazaDescriereRaft);
  const stergeRaft = useColectie((s) => s.stergeRaft);
  const adaugaInRaft = useColectie((s) => s.adaugaInRaft);
  const eliminaDinRaft = useColectie((s) => s.eliminaDinRaft);
  const reordoneazaRaft = useColectie((s) => s.reordoneazaRaft);

  const [confirmaStergerea, setConfirmaStergerea] = useState(false);
  const [alegeAlbume, setAlegeAlbume] = useState(false);

  // Raftul a fost șters (sau nu există): nu avem ce afișa.
  if (!raft) {
    return (
      <div className="text-sm text-stins">
        Raftul nu mai există.{" "}
        <button onClick={onInapoi} className="underline">
          Înapoi la rafturi
        </button>
      </div>
    );
  }

  const albume = raft.albumIds.map((id) => colectie[id]?.album).filter((a): a is Album => !!a);
  // Albumele din colecție care nu sunt încă pe raft (în „Ordinea mea”).
  const disponibile = ordine
    .filter((id) => !raft.albumIds.includes(id))
    .map((id) => colectie[id]?.album)
    .filter((a): a is Album => !!a);

  function reordoneaza(albumId: string, inLoculLui: string) {
    if (!raft) return;
    reordoneazaRaft(raft.id, raft.albumIds.indexOf(albumId), raft.albumIds.indexOf(inLoculLui));
  }

  function sterge() {
    stergeRaft(raftId);
    onInapoi();
  }

  return (
    // Tot raftul e o singură piesă de mobilă: antet, albume și scândura de jos, pe lemn.
    <div
      className="rounded-2xl px-6 pt-4 pb-5 flex flex-col gap-3 min-h-0 max-h-full"
      style={PERETE_LEMN}
    >
      <button
        onClick={onInapoi}
        className="self-start text-xs font-semibold rounded-full px-3 py-1 -ml-3 transition-colors hover:bg-white/10"
        style={{ color: TEXT_PE_LEMN_STINS }}
      >
        ← Toate rafturile
      </button>

      <TextEditabil
        valoare={raft.nume}
        onSalveaza={(v) => redenumesteRaft(raft.id, v)}
        placeholder="Numele raftului"
        maxLength={60}
        className="font-titlu text-3xl font-semibold"
        culoare={TEXT_PE_LEMN}
        obligatoriu
      />
      <TextEditabil
        valoare={raft.descriere}
        onSalveaza={(v) => seteazaDescriereRaft(raft.id, v)}
        placeholder="+ Adaugă o descriere"
        maxLength={140}
        className="text-sm -mt-2"
        culoare={TEXT_PE_LEMN_STINS}
      />

      <div className="flex items-center justify-between gap-4 mt-1">
        <span className="text-xs" style={{ color: TEXT_PE_LEMN_STINS }}>
          {albume.length} {albume.length === 1 ? "album" : "albume"}
          {albume.length > 1 && " · trage copertele ca să le aranjezi"}
        </span>

        <div className="flex gap-2">
          <button
            onClick={() => setAlegeAlbume((v) => !v)}
            className="px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: "var(--color-chihlimbar)", color: "var(--color-pe-chihlimbar)" }}
          >
            {alegeAlbume ? "Gata" : "+ Adaugă albume"}
          </button>
          <button
            onClick={() => setConfirmaStergerea(true)}
            className="px-3 py-2 rounded-lg text-sm font-semibold transition-colors hover:bg-white/10"
            style={{ color: TEXT_PE_LEMN_STINS }}
          >
            Șterge raftul
          </button>
        </div>
      </div>

      {confirmaStergerea && (
        <div
          className="rounded-xl p-4 flex items-center justify-between gap-4 animate-[aparitie_0.2s_ease-out]"
          style={{ background: "rgba(18,13,9,0.94)", border: "1px solid var(--color-linie)" }}
        >
          <span className="text-sm text-crem">
            Ștergi raftul „{raft.nume}”? Albumele rămân în colecție.
          </span>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={sterge}
              className="px-4 py-2 rounded-lg text-sm font-semibold"
              style={{ background: "var(--color-pericol)", color: "var(--color-crem)" }}
            >
              Da, șterge
            </button>
            <button
              onClick={() => setConfirmaStergerea(false)}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-crem border border-linie bg-panou hover:bg-panou-inalt"
            >
              Anulează
            </button>
          </div>
        </div>
      )}

      {/* Alegerea albumelor de pus pe raft */}
      {alegeAlbume && (
        <div
          className="rounded-xl p-4 animate-[aparitie_0.25s_ease-out]"
          style={{ background: "rgba(18,13,9,0.94)", border: "1px solid var(--color-linie)" }}
        >
          {disponibile.length === 0 ? (
            <div className="text-sm text-stins">
              {Object.keys(colectie).length === 0
                ? "Colecția ta e goală. Adaugă albume din Descoperă."
                : "Toate albumele din colecție sunt deja pe acest raft."}
            </div>
          ) : (
            <>
              <div className="text-xs text-stins mb-3">
                Click pe un album ca să-l pui pe raft:
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {disponibile.map((album) => (
                  <button
                    key={album.id}
                    onClick={() => adaugaInRaft(raft.id, album.id)}
                    title={`Adaugă „${album.titlu}”`}
                    className="group relative flex-shrink-0 w-[84px] text-left"
                  >
                    <img
                      src={album.coverUrl}
                      alt={album.titlu}
                      className="w-[84px] h-[84px] rounded-md object-cover transition-transform group-hover:-translate-y-1"
                    />
                    <span className="absolute inset-0 h-[84px] rounded-md flex items-center justify-center bg-[#2b2118]/0 text-transparent text-2xl font-semibold transition-colors group-hover:bg-[#2b2118]/55 group-hover:text-crem">
                      +
                    </span>
                    <div className="mt-1 text-[11px] text-crem truncate">{album.titlu}</div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Albumele de pe raft */}
      <div className="min-h-0 flex flex-col mt-2">
        {albume.length === 0 ? (
          !alegeAlbume && (
            <div
              className="flex flex-col items-center gap-3 py-10 text-center text-sm"
              style={{ color: TEXT_PE_LEMN_STINS }}
            >
              <div>Raftul e gol.</div>
              <button
                onClick={() => setAlegeAlbume(true)}
                className="px-4 py-2 rounded-lg font-semibold"
                style={{ background: "var(--color-chihlimbar)", color: "var(--color-pe-chihlimbar)" }}
              >
                + Adaugă albume din colecție
              </button>
            </div>
          )
        ) : (
          <GrilaSortabila
            albume={albume}
            activ={albume.length > 1}
            onReordoneaza={reordoneaza}
            onDeschide={onDeschideAlbum}
            variantaCard="lemn"
            actiuneCard={(album) => (
              <button
                onClick={() => eliminaDinRaft(raft.id, album.id)}
                title="Scoate de pe raft"
                aria-label={`Scoate „${album.titlu}” de pe raft`}
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs opacity-0 group-hover/card:opacity-100 transition-opacity"
                style={{ background: "rgba(15,11,8,0.85)", color: "var(--color-crem)" }}
              >
                ✕
              </button>
            )}
          />
        )}
      </div>

      {/* Scândura de jos */}
      <div style={SCANDURA} className="flex-shrink-0" />
    </div>
  );
}

// ---------- Text care devine câmp editabil la click ----------

type TextEditabilProps = {
  valoare: string;
  onSalveaza: (valoare: string) => void;
  placeholder: string;
  maxLength: number;
  className: string;
  culoare: string;
  obligatoriu?: boolean;
};

function TextEditabil({
  valoare,
  onSalveaza,
  placeholder,
  maxLength,
  className,
  culoare,
  obligatoriu = false,
}: TextEditabilProps) {
  const [editeaza, setEditeaza] = useState(false);
  const [text, setText] = useState(valoare);
  // Ieșirea din editare se face o singură dată: prin salvare SAU prin anulare.
  // (Când câmpul dispare, browserul poate trimite un „blur” care altfel ar salva după Escape.)
  const aIesit = useRef(false);

  function porneste() {
    setText(valoare);
    aIesit.current = false;
    setEditeaza(true);
  }

  function salveaza() {
    if (aIesit.current) return;
    aIesit.current = true;
    // Un nume gol nu e permis: revenim la cel vechi.
    if (!(obligatoriu && !text.trim())) onSalveaza(text);
    setEditeaza(false);
  }

  function anuleaza() {
    aIesit.current = true;
    setEditeaza(false);
  }

  if (editeaza) {
    return (
      <input
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={salveaza}
        onKeyDown={(e) => {
          if (e.key === "Enter") salveaza();
          if (e.key === "Escape") anuleaza();
        }}
        placeholder={placeholder}
        maxLength={maxLength}
        className={`${className} w-full bg-white/10 rounded-md px-2 -mx-2 py-0.5 outline-none ring-1 ring-white/30`}
        style={{ color: culoare }}
      />
    );
  }

  return (
    <button
      onClick={porneste}
      title="Click ca să editezi"
      className={`${className} text-left rounded-md px-2 -mx-2 py-0.5 transition-colors hover:bg-white/10`}
      style={{ color: culoare, opacity: valoare ? 1 : 0.7 }}
    >
      {valoare || placeholder}
    </button>
  );
}