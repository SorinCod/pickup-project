"use client";

import { useEffect, useState } from "react";
import { preiaDetaliiAlbum, type Album } from "@/lib/albums";
import { useColectie } from "@/store/colectie";
import DatePersonale from "@/components/DatePersonale";

type AlbumModalProps = {
  album: Album;
  onClose: () => void;
};

export default function AlbumModal({ album, onClose }: AlbumModalProps) {
  const [detalii, setDetalii] = useState<{ an: string; gen: string } | null>(null);
  const [seAdauga, setSeAdauga] = useState(false);
  const [confirmaEliminarea, setConfirmaEliminarea] = useState(false);

  // Din store: elementul din colecție (sau undefined) și rafturile pe care stă albumul.
  const element = useColectie((s) => s.colectie[album.id]);
  const rafturi = useColectie((s) => s.rafturi);
  const adaugaInColectie = useColectie((s) => s.adaugaInColectie);
  const eliminaDinColectie = useColectie((s) => s.eliminaDinColectie);

  const inColectie = element !== undefined;
  const nrRafturi = rafturi.filter((r) => r.albumIds.includes(album.id)).length;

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

  async function handleAdauga() {
    setSeAdauga(true);
    // Anul și genul trebuie salvate în colecție; dacă nu au venit încă, le cerem acum
    // (vin din cache, deci de obicei instant).
    const d = detalii ?? (await preiaDetaliiAlbum(album.id));
    adaugaInColectie(album, d ?? { an: "an necunoscut", gen: "gen necunoscut" });
    setSeAdauga(false);
  }

  function handleElimina() {
    // Cerem confirmare doar dacă utilizatorul ar pierde ceva personal.
    const areDatePersonale =
      !!element && (element.notite.trim() !== "" || element.rating !== null || nrRafturi > 0);

    if (areDatePersonale && !confirmaEliminarea) {
      setConfirmaEliminarea(true);
      return;
    }
    eliminaDinColectie(album.id);
    setConfirmaEliminarea(false);
  }

  return (
    <div className="fixed inset-0 flex items-center justify-end z-50 pr-16 pointer-events-none">
      {/* Fișa se lărgește când albumul e în colecție: în dreapta apar datele tale. */}
      <div className="bg-[#f4eee1] rounded-2xl p-8 flex gap-8 shadow-2xl pointer-events-auto max-h-[calc(100vh-4rem)] overflow-y-auto">
        <div className="flex flex-col gap-6 w-[440px] flex-shrink-0">
          <div className="flex items-start justify-between gap-8">
            <div className="min-w-0">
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
              className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full text-[#8a7a63] hover:bg-[#e9dfca]"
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

          {/* Colecție */}
          <div className="border-t border-[#e3d6bc] pt-5 flex flex-col gap-3">
            {!inColectie ? (
              <button
                onClick={handleAdauga}
                disabled={seAdauga}
                className="w-full py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-60"
                style={{ background: "#6e4227", color: "#f4eee1" }}
              >
                {seAdauga ? "Se adaugă..." : "+ Adaugă în colecție"}
              </button>
            ) : confirmaEliminarea ? (
              <div className="rounded-xl bg-[#fbf3e6] border border-[#e3c9a8] p-4 flex flex-col gap-3">
                <div className="text-sm text-[#2b2118]">
                  Albumul are date personale (notițe, rating sau rafturi) care se vor pierde. Îl
                  elimini din colecție?
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleElimina}
                    className="flex-1 py-2 rounded-lg text-sm font-semibold"
                    style={{ background: "#a3402a", color: "#f4eee1" }}
                  >
                    Da, elimină
                  </button>
                  <button
                    onClick={() => setConfirmaEliminarea(false)}
                    className="flex-1 py-2 rounded-lg text-sm font-semibold text-[#6e4227] border border-[#dacbaa] bg-white"
                  >
                    Anulează
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span
                  className="rounded-full px-3 py-1 text-xs font-semibold"
                  style={{ background: "#e9dfca", color: "#6e4227" }}
                >
                  ✓ În colecție
                </span>
                <button
                  onClick={handleElimina}
                  className="text-xs text-[#8a7a63] underline underline-offset-2 hover:text-[#a3402a]"
                >
                  Elimină din colecție
                </button>
              </div>
            )}
          </div>
        </div>

        {inColectie && (
          <>
            <div className="w-px self-stretch bg-[#e3d6bc] flex-shrink-0" />
            <DatePersonale albumId={album.id} />
          </>
        )}
      </div>
    </div>
  );
}