"use client";

import { useEffect, useState } from "react";
import { cautaAlbume, preiaAlbumDupaId, type Album } from "@/lib/albums";

const ID_URI_IMPLICITE = ["78808872", "12114240", "265280732", "14880659"];

type ShelfProps = {
  onDeschide: (album: Album) => void;
};

export default function Shelf({ onDeschide }: ShelfProps) {
  const [cautare, setCautare] = useState("");
  const [albume, setAlbume] = useState<Album[]>([]);
  const [seIncarca, setSeIncarca] = useState(false);

  useEffect(() => {
    // Steguleț: dacă utilizatorul a tastat altceva între timp,
    // răspunsul vechi nu mai are voie să suprascrie raftul.
    let anulat = false;

    if (!cautare.trim()) {
      Promise.all(ID_URI_IMPLICITE.map((id) => preiaAlbumDupaId(id))).then((rezultate) => {
        if (!anulat) setAlbume(rezultate.filter((a): a is Album => a !== null));
      });
      return () => {
        anulat = true;
      };
    }

    const timer = setTimeout(async () => {
      setSeIncarca(true);
      const rezultate = await cautaAlbume(cautare);
      if (!anulat) {
        setAlbume(rezultate);
        setSeIncarca(false);
      }
    }, 400);

    return () => {
      anulat = true;
      clearTimeout(timer);
    };
  }, [cautare]);

  return (
    <div className="w-[380px] flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={cautare}
          onChange={(e) => setCautare(e.target.value)}
          placeholder="Caută artist sau album"
          className="flex-grow px-4 py-3 rounded-xl border border-[#dacbaa] bg-white text-sm"
        />

        <div className="relative group flex-shrink-0">
          <button
            type="button"
            aria-label="Instrucțiuni de folosire"
            className="w-8 h-8 rounded-full border border-[#dacbaa] bg-white text-[#8a7a63] text-sm font-semibold flex items-center justify-center"
          >
            i
          </button>

          <div className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-[#2b2118] text-[#f4eee1] text-xs p-4 flex flex-col gap-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity z-10">
            <div>1. Caută albumul tău preferat</div>
            <div>2. Selectează-l și trage discul pe pick-up</div>
            <div>3. Bucură-te de muzică!</div>
          </div>
        </div>
      </div>

      {seIncarca && cautare.trim() && <div className="text-sm text-[#8a7a63]">Se caută...</div>}

      <div
        className="grid grid-cols-2 gap-4 overflow-y-auto pr-1"
        style={{ maxHeight: "630px" }}
      >
        {albume.map((album) => (
          <button
            key={album.id}
            onClick={() => onDeschide(album)}
            className="flex flex-col gap-2 text-left"
          >
            <img
              src={album.coverUrl}
              alt={album.titlu}
              className="w-full aspect-square rounded-lg object-cover"
            />
            <div>
              <div className="text-sm font-semibold text-[#2b2118] truncate">
                {album.titlu}
              </div>
              <div className="text-xs text-[#8a7a63] truncate">{album.artist}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}