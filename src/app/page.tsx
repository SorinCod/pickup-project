"use client";

import { useState } from "react";
import Turntable from "@/components/Turntable";
import Descopera from "@/components/Descopera";
import ColectiaMea from "@/components/ColectiaMea";
import AlbumModal from "@/components/AlbumModal";
import type { Album } from "@/lib/albums";
import { useHidratareColectie } from "@/store/colectie";

type Sectiune = "descopera" | "colectie";

const SECTIUNI: { id: Sectiune; eticheta: string }[] = [
  { id: "descopera", eticheta: "Descoperă" },
  { id: "colectie", eticheta: "Colecția mea" },
];

export default function Home() {
  const [albumSelectat, setAlbumSelectat] = useState<Album | null>(null);
  const [albumInModal, setAlbumInModal] = useState<Album | null>(null);
  const [sectiune, setSectiune] = useState<Sectiune>("descopera");

  // Încarcă colecția din localStorage după ce pagina s-a montat în browser.
  const hidratat = useHidratareColectie();

  function handleDropPeDisc(id: string) {
    if (albumInModal && albumInModal.id === id) {
      setAlbumSelectat(albumInModal);
      setAlbumInModal(null);
    }
  }

  return (
    <main
      className="flex h-screen items-start gap-10 p-12 pt-16 overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 30% 32%, #faf6ec 0%, #f4eee1 45%, #e8ddc4 100%)",
      }}
    >
      {/* Stânga: pick-up-ul, mereu pe ecran */}
      <div className="flex-shrink-0">
        <Turntable album={albumSelectat} onDropAlbum={handleDropPeDisc} />
      </div>

      <div
        className="w-px flex-shrink-0 self-stretch"
        style={{ background: "#dacbaa", opacity: 0.6 }}
      />

      {/* Dreapta: Descoperă / Colecția mea */}
      <div className="flex-1 min-w-0 h-full flex flex-col gap-6">
        <nav
          className="flex self-start rounded-full p-1 gap-1"
          style={{ background: "#e9dfca" }}
        >
          {SECTIUNI.map((s) => {
            const activ = sectiune === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setSectiune(s.id)}
                aria-pressed={activ}
                className="px-5 py-2 rounded-full text-sm font-semibold transition-colors"
                style={{
                  background: activ ? "#6e4227" : "transparent",
                  color: activ ? "#f4eee1" : "#8a7a63",
                }}
              >
                {s.eticheta}
              </button>
            );
          })}
        </nav>

        <div className="flex-1 min-h-0">
          {sectiune === "descopera" ? (
            <Descopera onDeschide={setAlbumInModal} />
          ) : (
            <ColectiaMea hidratat={hidratat} onDeschide={setAlbumInModal} />
          )}
        </div>
      </div>

      {albumInModal && (
        <AlbumModal
          key={albumInModal.id}
          album={albumInModal}
          onClose={() => setAlbumInModal(null)}
        />
      )}
    </main>
  );
}