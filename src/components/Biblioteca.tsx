"use client";

import { useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Album } from "@/lib/albums";
import { useColectie, type Raft } from "@/store/colectie";
import { PERETE_LEMN, SCANDURA, TEXT_PE_LEMN, TEXT_PE_LEMN_STINS } from "@/lib/lemn";

// ---------- ID-uri pentru drag & drop ----------
// Același album poate sta pe mai multe rafturi, deci ID-ul albumului singur nu e unic.
// Coperta de pe o poliță primește „c|raftId|albumId”, iar polița însăși „p|raftId”.

const idCoperta = (raftId: string, albumId: string) => `c|${raftId}|${albumId}`;
const idPolita = (raftId: string) => `p|${raftId}`;

function citesteId(id: string): { raftId: string; albumId?: string } {
  const [tip, raftId, albumId] = id.split("|");
  return tip === "c" ? { raftId, albumId } : { raftId };
}

// Când mouse-ul e și peste o copertă, și peste polița ei, preferăm coperta
// (ca să știm exact unde să inserăm). Dacă nu e peste nimic, luăm cel mai apropiat element.
const detecteazaColiziuni: CollisionDetection = (args) => {
  const subMouse = pointerWithin(args);
  if (subMouse.length > 0) {
    const coperta = subMouse.find((c) => String(c.id).startsWith("c|"));
    return coperta ? [coperta] : subMouse;
  }
  return closestCenter(args);
};

// ---------- Biblioteca ----------

type BibliotecaProps = {
  onDeschideRaft: (raftId: string) => void;
  onDeschideAlbum: (album: Album) => void;
};

// Vederea „Rafturi”: un corp de bibliotecă cu câte o poliță pentru fiecare raft.
// Copertele se pot trage pe aceeași poliță (rearanjare) sau pe alta (mutare).
export default function Biblioteca({ onDeschideRaft, onDeschideAlbum }: BibliotecaProps) {
  const rafturi = useColectie((s) => s.rafturi);
  const colectie = useColectie((s) => s.colectie);
  const reordoneazaRaft = useColectie((s) => s.reordoneazaRaft);
  const mutaIntreRafturi = useColectie((s) => s.mutaIntreRafturi);

  // Tragerea pornește după 6px, ca un click simplu să deschidă în continuare fișa.
  const senzori = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  // Ignorăm „click-ul fantomă” trimis de browser la finalul unei trageri.
  const tocmaiATras = useRef(false);

  const [tras, setTras] = useState<{ raftId: string; albumId: string } | null>(null);
  const albumTras = tras ? colectie[tras.albumId]?.album : undefined;
  // Raftul peste care e coperta trasă acum (ca să-l luminăm).
  const [raftPeste, setRaftPeste] = useState<string | null>(null);

  function laInceputTragere(e: DragStartEvent) {
    const { raftId, albumId } = citesteId(String(e.active.id));
    if (albumId) setTras({ raftId, albumId });
  }

  function laMiscare(e: DragOverEvent) {
    setRaftPeste(e.over ? citesteId(String(e.over.id)).raftId : null);
  }

  function laFinalTragere(e: DragEndEvent) {
    setTras(null);
    setRaftPeste(null);
    tocmaiATras.current = true;
    setTimeout(() => (tocmaiATras.current = false), 0);
    if (!e.over) return;

    const sursa = citesteId(String(e.active.id));
    const tinta = citesteId(String(e.over.id));
    if (!sursa.albumId) return;

    const raftTinta = rafturi.find((r) => r.id === tinta.raftId);
    const raftSursa = rafturi.find((r) => r.id === sursa.raftId);
    if (!raftTinta || !raftSursa) return;

    // Poziția din raftul țintă: în locul copertei peste care l-ai lăsat, sau la final.
    const index = tinta.albumId ? raftTinta.albumIds.indexOf(tinta.albumId) : undefined;

    if (sursa.raftId === tinta.raftId) {
      // Aceeași poliță: rearanjare.
      if (index === undefined || tinta.albumId === sursa.albumId) return;
      reordoneazaRaft(raftSursa.id, raftSursa.albumIds.indexOf(sursa.albumId), index);
    } else {
      // Altă poliță: mutare.
      mutaIntreRafturi(sursa.albumId, sursa.raftId, tinta.raftId, index);
    }
  }

  function deschideAlbum(album: Album) {
    if (!tocmaiATras.current) onDeschideAlbum(album);
  }

  return (
    <div className="h-full overflow-y-auto pr-1 pb-4">
      <div className="rounded-2xl p-6 pt-5 flex flex-col gap-7" style={PERETE_LEMN}>
        {rafturi.length > 1 && (
          <div className="text-xs -mb-3" style={{ color: TEXT_PE_LEMN_STINS }}>
            Trage o copertă pe alt raft ca s-o muți, sau pe același raft ca s-o rearanjezi.
          </div>
        )}

        <DndContext
          sensors={senzori}
          collisionDetection={detecteazaColiziuni}
          onDragStart={laInceputTragere}
          onDragOver={laMiscare}
          onDragEnd={laFinalTragere}
          onDragCancel={() => {
            setTras(null);
            setRaftPeste(null);
          }}
        >
          {rafturi.map((raft) => (
            <Polita
              key={raft.id}
              raft={raft}
              tragereActiva={tras !== null}
              // Luminăm polița când o copertă venită de pe ALT raft e deasupra ei.
              evidentiata={tras !== null && tras.raftId !== raft.id && raftPeste === raft.id}
              onDeschideRaft={() => onDeschideRaft(raft.id)}
              onDeschideAlbum={deschideAlbum}
            />
          ))}

          {/* Coperta care urmează mouse-ul */}
          <DragOverlay dropAnimation={{ duration: 200, easing: "ease-out" }}>
            {albumTras && (
              <img
                src={albumTras.coverUrl}
                alt=""
                className="w-[110px] h-[110px] object-cover rounded-[3px] rotate-[-3deg] scale-105 cursor-grabbing"
                style={{ boxShadow: "0 18px 28px rgba(0,0,0,0.55)" }}
              />
            )}
          </DragOverlay>
        </DndContext>

        <PolitaNoua primulRaft={rafturi.length === 0} />
      </div>
    </div>
  );
}

// ---------- O poliță ----------

type PolitaProps = {
  raft: Raft;
  tragereActiva: boolean;
  evidentiata: boolean;
  onDeschideRaft: () => void;
  onDeschideAlbum: (album: Album) => void;
};

function Polita({
  raft,
  tragereActiva,
  evidentiata,
  onDeschideRaft,
  onDeschideAlbum,
}: PolitaProps) {
  const colectie = useColectie((s) => s.colectie);
  // Raftul ține doar ID-uri; albumele propriu-zise le luăm din colecție.
  const albume = raft.albumIds.map((id) => colectie[id]?.album).filter((a): a is Album => !!a);

  // Toată polița e o zonă în care poți lăsa o copertă (util mai ales când e goală).
  const { setNodeRef } = useDroppable({ id: idPolita(raft.id) });

  return (
    <section className="animate-[aparitie_0.35s_ease-out]">
      {/* Eticheta raftului */}
      <div className="flex items-baseline justify-between gap-4 mb-3 px-1">
        <button onClick={onDeschideRaft} className="group text-left min-w-0">
          <span
            className="font-titlu text-xl font-semibold group-hover:underline underline-offset-4 decoration-1"
            style={{ color: TEXT_PE_LEMN }}
          >
            {raft.nume}
          </span>
          <span className="ml-2 font-mono text-[11px]" style={{ color: TEXT_PE_LEMN_STINS }}>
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
      <div
        ref={setNodeRef}
        className="flex items-end gap-3 overflow-x-auto px-2 pt-2 min-h-[124px] rounded-t-lg transition-colors duration-200"
        style={{ background: evidentiata ? "rgba(255,214,160,0.12)" : "transparent" }}
      >
        <SortableContext
          items={albume.map((a) => idCoperta(raft.id, a.id))}
          strategy={horizontalListSortingStrategy}
        >
          {albume.length === 0 ? (
            <button
              onClick={onDeschideRaft}
              className="self-center w-full text-center text-xs py-8"
              style={{ color: TEXT_PE_LEMN_STINS }}
            >
              {tragereActiva ? "Lasă coperta aici" : "Raft gol — deschide-l ca să adaugi albume"}
            </button>
          ) : (
            albume.map((album) => (
              <CopertaPePolita
                key={album.id}
                raftId={raft.id}
                album={album}
                onClick={() => onDeschideAlbum(album)}
              />
            ))
          )}
        </SortableContext>
      </div>

      {/* Scândura */}
      <div
        style={{
          ...SCANDURA,
          filter: evidentiata ? "brightness(1.25)" : undefined,
          transition: "filter 0.2s",
        }}
      />
    </section>
  );
}

// ---------- O copertă care se poate trage ----------

type CopertaPePolitaProps = {
  raftId: string;
  album: Album;
  onClick: () => void;
};

function CopertaPePolita({ raftId, album, onClick }: CopertaPePolitaProps) {
  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({
    id: idCoperta(raftId, album.id),
  });

  return (
    <button
      ref={setNodeRef}
      {...listeners}
      onClick={onClick}
      title={`${album.titlu} — ${album.artist}`}
      className={`flex-shrink-0 w-[110px] cursor-grab active:cursor-grabbing ${
        isDragging ? "opacity-30" : "transition-[translate] duration-200 hover:-translate-y-2"
      }`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <img
        src={album.coverUrl}
        alt={album.titlu}
        draggable={false}
        className="w-[110px] h-[110px] object-cover rounded-[3px]"
        style={{ boxShadow: "0 6px 10px rgba(0,0,0,0.45), 0 0 0 1px rgba(0,0,0,0.25)" }}
      />
    </button>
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
          style={{ background: "rgba(18,13,9,0.94)", border: "1px solid var(--color-linie)" }}
        >
          <input
            autoFocus
            value={nume}
            onChange={(e) => setNume(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && inchide()}
            placeholder="Numele raftului (ex: Late Night Listening)"
            maxLength={60}
            className="px-3 py-2.5 rounded-lg border border-linie bg-panou text-sm text-crem"
          />
          <input
            value={descriere}
            onChange={(e) => setDescriere(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && inchide()}
            placeholder="Descriere (opțional)"
            maxLength={140}
            className="px-3 py-2.5 rounded-lg border border-linie bg-panou text-sm text-crem"
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={inchide}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-crem hover:bg-white/5"
            >
              Anulează
            </button>
            <button
              type="submit"
              disabled={!nume.trim()}
              className="px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-40"
              style={{ background: "var(--color-chihlimbar)", color: "var(--color-pe-chihlimbar)" }}
            >
              Creează raftul
            </button>
          </div>
        </form>
      )}
    </section>
  );
}