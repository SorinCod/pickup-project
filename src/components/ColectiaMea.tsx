"use client";

import { useState } from "react";
import type { Album } from "@/lib/albums";
import ToateAlbumele from "@/components/ToateAlbumele";
import Biblioteca from "@/components/Biblioteca";
import RaftDetaliu from "@/components/RaftDetaliu";

type Vedere = "toate" | "rafturi";

type ColectiaMeaProps = {
  hidratat: boolean;
  onDeschide: (album: Album) => void;
};

// „Colecția mea”: comută între toate albumele și rafturi; un raft poate fi deschis individual.
export default function ColectiaMea({ hidratat, onDeschide }: ColectiaMeaProps) {
  const [vedere, setVedere] = useState<Vedere>("toate");
  const [raftDeschis, setRaftDeschis] = useState<string | null>(null);

  if (!hidratat) {
    return <div className="text-sm text-stins">Se încarcă colecția...</div>;
  }

  function schimbaVederea(v: Vedere) {
    setVedere(v);
    setRaftDeschis(null);
  }

  return (
    <div className="flex flex-col gap-4 min-h-0 h-full">
      {/* Comutator secundar */}
      <div className="flex gap-5 border-b border-linie">
        {(
          [
            { id: "toate", eticheta: "Toate albumele" },
            { id: "rafturi", eticheta: "Rafturi" },
          ] as const
        ).map((o) => {
          const activ = vedere === o.id;
          return (
            <button
              key={o.id}
              onClick={() => schimbaVederea(o.id)}
              aria-pressed={activ}
              className="pb-2 -mb-px text-sm font-semibold border-b-2 transition-colors"
              style={{
                color: activ ? "var(--color-crem)" : "var(--color-slab)",
                borderColor: activ ? "var(--color-chihlimbar)" : "transparent",
              }}
            >
              {o.eticheta}
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-h-0">
        {vedere === "toate" ? (
          <ToateAlbumele onDeschide={onDeschide} />
        ) : raftDeschis ? (
          <RaftDetaliu
            raftId={raftDeschis}
            onInapoi={() => setRaftDeschis(null)}
            onDeschideAlbum={onDeschide}
          />
        ) : (
          <Biblioteca onDeschideRaft={setRaftDeschis} onDeschideAlbum={onDeschide} />
        )}
      </div>
    </div>
  );
}