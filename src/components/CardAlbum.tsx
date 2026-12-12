"use client";

import type { ButtonHTMLAttributes } from "react";
import type { Album } from "@/lib/albums";

type CardAlbumProps = {
  album: Album;
  inColectie?: boolean;
  onClick: () => void;
  // Proprietăți extra puse pe buton (ex: evenimentele de drag & drop din Colecția mea).
  butonProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  // „lemn” = text deschis, pentru carduri așezate pe fundalul de lemn al unui raft.
  varianta?: "deschis" | "lemn";
};

// Cardul cu copertă, titlu și artist, folosit și în Descoperă, și în Colecția mea.
export default function CardAlbum({
  album,
  inColectie = false,
  onClick,
  butonProps,
  varianta = "deschis",
}: CardAlbumProps) {
  const culoareTitlu = varianta === "lemn" ? "#f4eee1" : "var(--color-crem)";
  const culoareArtist = varianta === "lemn" ? "#c9b596" : "var(--color-stins)";

  return (
    <button {...butonProps} onClick={onClick} className="group flex flex-col gap-2 text-left w-full">
      <div className="relative">
        <img
          src={album.coverUrl}
          alt={album.titlu}
          className="w-full aspect-square rounded-lg object-cover shadow-sm transition-transform duration-200 group-hover:-translate-y-1 group-hover:shadow-md"
        />
        {inColectie && (
          <span
            className="absolute top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{ background: "rgba(15,11,8,0.85)", color: "var(--color-chihlimbar)" }}
          >
            ✓ În colecție
          </span>
        )}
      </div>
      <div>
        <div className="text-sm font-semibold truncate" style={{ color: culoareTitlu }}>
          {album.titlu}
        </div>
        <div className="text-xs truncate" style={{ color: culoareArtist }}>
          {album.artist}
        </div>
      </div>
    </button>
  );
}