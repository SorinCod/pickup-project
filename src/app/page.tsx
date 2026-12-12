"use client";

import { useState } from "react";
import Turntable from "@/components/Turntable";
import Shelf from "@/components/Shelf";
import AlbumModal from "@/components/AlbumModal";
import type { Album } from "@/lib/albums";

export default function Home() {
  const [albumSelectat, setAlbumSelectat] = useState<Album | null>(null);
  const [albumInModal, setAlbumInModal] = useState<Album | null>(null);

  function handleDropPeDisc(id: string) {
    if (albumInModal && albumInModal.id === id) {
      setAlbumSelectat(albumInModal);
      setAlbumInModal(null);
    }
  }

  return (
    <main
      className="flex h-screen items-start justify-center gap-10 p-12 pt-16 overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 50% 32%, #faf6ec 0%, #f4eee1 45%, #e8ddc4 100%)",
      }}
    >
      <Turntable album={albumSelectat} onDropAlbum={handleDropPeDisc} />

      <div
        className="w-px flex-shrink-0"
        style={{ height: "630px", background: "#dacbaa", opacity: 0.6 }}
      />

      <Shelf onDeschide={setAlbumInModal} />

      {albumInModal && (
        <AlbumModal key={albumInModal.id} album={albumInModal} onClose={() => setAlbumInModal(null)} />
      )}
    </main>
  );
}