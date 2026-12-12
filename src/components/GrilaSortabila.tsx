"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Album } from "@/lib/albums";
import CardAlbum from "@/components/CardAlbum";

type GrilaSortabilaProps = {
  albume: Album[];
  // Dacă e false, grila e doar de afișat (fără tragere).
  activ: boolean;
  onReordoneaza: (albumId: string, inLoculLui: string) => void;
  onDeschide: (album: Album) => void;
  // Opțional: un buton mic în colțul fiecărui card (ex: „scoate de pe raft”).
  actiuneCard?: (album: Album) => ReactNode;
  variantaCard?: "deschis" | "lemn";
};

// Grilă de coperte care se pot rearanja prin drag & drop.
// O folosesc și „Toate albumele” (Ordinea mea), și raftul deschis.
export default function GrilaSortabila({
  albume,
  activ,
  onReordoneaza,
  onDeschide,
  actiuneCard,
  variantaCard = "deschis",
}: GrilaSortabilaProps) {
  // Tragerea pornește abia după 6px de mișcare, ca un click simplu să deschidă în continuare fișa.
  const senzori = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  // După o tragere, browserul trimite și un „click” la eliberarea mouse-ului.
  // Îl ignorăm, ca fișa să nu se deschidă la finalul fiecărei rearanjări.
  const tocmaiATras = useRef(false);

  // Albumul tras acum: îl desenăm într-un DragOverlay, deasupra întregii pagini,
  // ca să nu fie tăiat de marginile grilei (care are overflow pentru scroll).
  const [idTras, setIdTras] = useState<string | null>(null);
  const albumTras = albume.find((a) => a.id === idTras);

  function laInceputTragere(e: DragStartEvent) {
    setIdTras(String(e.active.id));
  }

  function laFinalTragere(e: DragEndEvent) {
    setIdTras(null);
    tocmaiATras.current = true;
    setTimeout(() => (tocmaiATras.current = false), 0);
    if (e.over && e.active.id !== e.over.id) {
      onReordoneaza(String(e.active.id), String(e.over.id));
    }
  }

  function deschide(album: Album) {
    if (!tocmaiATras.current) onDeschide(album);
  }

  return (
    <DndContext
      sensors={senzori}
      collisionDetection={closestCenter}
      onDragStart={laInceputTragere}
      onDragEnd={laFinalTragere}
      onDragCancel={() => setIdTras(null)}
    >
      <SortableContext items={albume.map((a) => a.id)} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-5 overflow-y-auto pr-1 pb-4 pt-1">
          {albume.map((album) => (
            <CardSortabil
              key={album.id}
              album={album}
              activ={activ}
              onClick={() => deschide(album)}
              actiune={actiuneCard?.(album)}
              varianta={variantaCard}
            />
          ))}
        </div>
      </SortableContext>

      {/* Copia care urmează mouse-ul în timpul tragerii */}
      <DragOverlay dropAnimation={{ duration: 200, easing: "ease-out" }}>
        {albumTras && (
          <div className="scale-[1.05] rotate-[-2deg] drop-shadow-2xl cursor-grabbing">
            <CardAlbum album={albumTras} onClick={() => {}} varianta={variantaCard} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

// ---------- Card care se poate trage ----------

type CardSortabilProps = {
  album: Album;
  activ: boolean;
  onClick: () => void;
  actiune?: ReactNode;
  varianta: "deschis" | "lemn";
};

function CardSortabil({ album, activ, onClick, actiune, varianta }: CardSortabilProps) {
  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({
    id: album.id,
    disabled: !activ,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      // Locul gol lăsat în grilă cât timp copia lui e trasă cu mouse-ul.
      className={`relative group/card ${isDragging ? "opacity-30" : ""}`}
    >
      <div className={activ ? "cursor-grab active:cursor-grabbing" : ""}>
        <CardAlbum
          album={album}
          onClick={onClick}
          butonProps={activ ? listeners : undefined}
          varianta={varianta}
        />
      </div>
      {actiune && !isDragging && <div className="absolute top-2 right-2">{actiune}</div>}
    </div>
  );
}