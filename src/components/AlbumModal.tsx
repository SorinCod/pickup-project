"use client";

import { useEffect, useState } from "react";
import { preiaDetaliiAlbum, type Album } from "@/lib/albums";

type AlbumModalProps = {
  album: Album;
  onClose: () => void;
};

export default function AlbumModal({ album, onClose }: AlbumModalProps) {
  const [detalii, setDetalii] = useState<{ an: string; gen: string } | null>(null);

  // Nu mai resetăm `detalii` aici: page.tsx dă modalului key={album.id},
  // deci la alt album React construiește un modal nou, cu stare curată.
  useEffect(() => {
    let anulat = false;
    preiaDetaliiAlbum(album.id).then((rezultat) => {
      if (!anulat) setDetalii(rezultat);
    });

    return () => {
      anulat = true;
    };
  }, [album]);

  return (
    <div className="fixed inset-0 flex items-center justify-end z-50 pr-16 pointer-events-none">
      <div className="bg-[#f4eee1] rounded-2xl p-8 flex flex-col gap-6 shadow-2xl pointer-events-auto">
        <div className="flex items-center justify-between gap-8">
          <div>
            <div className="font-semibold text-[#2b2118]">{album.titlu}</div>
            <div className="text-sm text-[#8a7a63]">{album.artist}</div>
            {detalii && (
              <div className="text-xs text-[#a89a82]">
                ({detalii.an} • {detalii.gen})
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Închide"
            className="w-8 h-8 flex items-center justify-center rounded-full text-[#8a7a63] hover:bg-[#e9dfca]"
          >
            ✕
          </button>
        </div>

        <div className="flex items-center gap-10">
          <img
            src={album.coverUrl}
            alt={album.titlu}
            className="w-40 h-40 rounded-lg object-cover flex-shrink-0"
          />

          <div
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData("text/plain", album.id);
              e.dataTransfer.setDragImage(e.currentTarget, 80, 80);
            }}
            className="relative w-40 h-40 rounded-full flex-shrink-0 cursor-grab active:cursor-grabbing overflow-hidden transition-transform duration-200 hover:scale-105"
            style={{ background: "#17140f" }}
          >
            <img
              src={album.coverUrl}
              alt=""
              draggable={false}
              className="absolute rounded-full object-cover"
              style={{
                left: "50%",
                top: "50%",
                width: "42%",
                height: "42%",
                transform: "translate(-50%, -50%)",
              }}
            />
            <div
              className="absolute rounded-full"
              style={{
                left: "50%",
                top: "50%",
                width: "6%",
                height: "6%",
                transform: "translate(-50%, -50%)",
                background: "#231a10",
              }}
            />
          </div>
        </div>

        <p className="text-xs text-center text-[#8a7a63]">
          Trage discul pe pick-up ca să-l asculți
        </p>
      </div>
    </div>
  );
}