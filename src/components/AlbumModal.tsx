"use client";

import { useEffect, useState } from "react";
import { preiaDetaliiAlbum, preiaPieseAlbum, type Album, type Piesa } from "@/lib/albums";
import { useColectie } from "@/store/colectie";
import DatePersonale from "@/components/DatePersonale";
import DiscVinil from "@/components/DiscVinil";

type AlbumModalProps = {
  album: Album;
  onClose: () => void;
};

type Tab = "album" | "tracklist";

export default function AlbumModal({ album, onClose }: AlbumModalProps) {
  const [detalii, setDetalii] = useState<{ an: string; gen: string } | null>(null);
  const [piese, setPiese] = useState<Piesa[] | null>(null);
  const [tab, setTab] = useState<Tab>("album");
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
    // Același album e deja în cache, deci tracklist-ul nu mai face o cerere nouă.
    preiaPieseAlbum(album.id).then((rezultat) => {
      if (!anulat) setPiese(rezultat ?? []);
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
      <div className="bg-panou border border-linie rounded-2xl p-8 flex gap-8 shadow-2xl shadow-black/60 pointer-events-auto max-h-[calc(100vh-4rem)] overflow-y-auto">
        <div className="flex flex-col gap-6 w-[440px] flex-shrink-0">
          <div className="flex items-start justify-between gap-8">
            <div className="min-w-0">
              <div className="font-titlu text-2xl font-semibold leading-tight text-crem">{album.titlu}</div>
              <div className="text-sm text-stins">{album.artist}</div>
              {detalii && (
                <div className="mt-1 font-mono text-[11px] tracking-wide text-slab">
                  {detalii.an} · {detalii.gen}
                </div>
              )}
            </div>
            <button
              onClick={onClose}
              aria-label="Închide"
              className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full text-stins hover:bg-panou-inalt"
            >
              ✕
            </button>
          </div>

          {/* Tab-urile fișei: Album / Tracklist */}
          <div role="tablist" className="flex gap-6 border-b border-linie -mt-2">
            <ButonTab activ={tab === "album"} onClick={() => setTab("album")}>
              Album
            </ButonTab>
            <ButonTab activ={tab === "tracklist"} onClick={() => setTab("tracklist")}>
              Tracklist
              {piese && piese.length > 0 && (
                <span className="ml-1.5 font-mono text-[10px] font-normal text-slab">
                  {piese.length}
                </span>
              )}
            </ButonTab>
          </div>

          {tab === "album" ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-center gap-10">
                <img
                  src={album.coverUrl}
                  alt={album.titlu}
                  className="w-40 h-40 rounded-lg object-cover flex-shrink-0"
                />

                {/* Discul: îl tragi pe pick-up ca să-l asculți */}
                <div
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", album.id);
                    e.dataTransfer.setDragImage(e.currentTarget, 80, 80);
                  }}
                  className="w-40 h-40 rounded-full flex-shrink-0 cursor-grab active:cursor-grabbing transition-transform duration-200 hover:scale-105"
                >
                  <DiscVinil coverUrl={album.coverUrl} titlu={album.titlu} />
                </div>
              </div>

              <p className="text-xs text-center text-stins">
                Trage discul pe pick-up ca să-l asculți
              </p>
            </div>
          ) : (
            <Tracklist piese={piese} artistAlbum={album.artist} />
          )}

          {/* Colecție */}
          <div className="border-t border-linie pt-5 flex flex-col gap-3">
            {!inColectie ? (
              <button
                onClick={handleAdauga}
                disabled={seAdauga}
                className="w-full py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-60"
                style={{ background: "var(--color-chihlimbar)", color: "var(--color-pe-chihlimbar)" }}
              >
                {seAdauga ? "Se adaugă..." : "+ Adaugă în colecție"}
              </button>
            ) : confirmaEliminarea ? (
              <div className="rounded-xl bg-panou-inalt border border-[rgba(224,160,64,0.35)] p-4 flex flex-col gap-3">
                <div className="text-sm text-crem">
                  Albumul are date personale (notițe, rating sau rafturi) care se vor pierde. Îl
                  elimini din colecție?
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleElimina}
                    className="flex-1 py-2 rounded-lg text-sm font-semibold"
                    style={{ background: "var(--color-pericol)", color: "var(--color-crem)" }}
                  >
                    Da, elimină
                  </button>
                  <button
                    onClick={() => setConfirmaEliminarea(false)}
                    className="flex-1 py-2 rounded-lg text-sm font-semibold text-crem border border-linie bg-panou hover:bg-panou-inalt"
                  >
                    Anulează
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span
                  className="rounded-full px-3 py-1 text-xs font-semibold"
                  style={{ background: "rgba(224,160,64,0.14)", color: "var(--color-chihlimbar)" }}
                >
                  ✓ În colecție
                </span>
                <button
                  onClick={handleElimina}
                  className="text-xs text-stins underline underline-offset-2 hover:text-pericol"
                >
                  Elimină din colecție
                </button>
              </div>
            )}
          </div>
        </div>

        {inColectie && (
          <>
            <div className="w-px self-stretch bg-linie flex-shrink-0" />
            <DatePersonale albumId={album.id} />
          </>
        )}
      </div>
    </div>
  );
}

// ---------- Un tab din bara de sus ----------

function ButonTab({
  activ,
  onClick,
  children,
}: {
  activ: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      role="tab"
      aria-selected={activ}
      onClick={onClick}
      className={`relative pb-2.5 text-sm font-semibold transition-colors ${
        activ ? "text-chihlimbar" : "text-stins hover:text-crem"
      }`}
    >
      {children}
      {/* Linia de sub tab-ul activ stă exact peste linia de jos a barei */}
      {activ && <span className="absolute left-0 right-0 -bottom-px h-0.5 rounded-full bg-chihlimbar" />}
    </button>
  );
}

// ---------- Tracklist ----------

// 245 secunde -> "4:05"
function formateazaDurata(secunde: number) {
  const m = Math.floor(secunde / 60);
  const s = Math.floor(secunde % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

type TracklistProps = {
  piese: Piesa[] | null; // null = încă se încarcă
  artistAlbum: string;
};

// Are aceeași înălțime ca tab-ul „Album”, ca fișa să nu sară când schimbi tab-ul;
// la albumele lungi lista se derulează în interior.
function Tracklist({ piese, artistAlbum }: TracklistProps) {
  if (!piese || piese.length === 0) {
    return (
      <div className="h-[196px] flex items-center justify-center text-sm text-stins">
        {piese ? "Tracklist indisponibil pentru acest album." : "Se încarcă..."}
      </div>
    );
  }

  const totalMinute = Math.round(piese.reduce((suma, p) => suma + p.durata, 0) / 60);

  return (
    <div className="h-[196px] flex flex-col animate-[aparitie_0.2s_ease-out]">
      <div className="font-mono text-[11px] text-slab px-2 pb-1.5">
        {piese.length} {piese.length === 1 ? "piesă" : "piese"} · {totalMinute} min
      </div>
      <ol className="flex-1 min-h-0 overflow-y-auto pr-1">
        {piese.map((piesa, i) => (
          <li
            key={`${i}-${piesa.id}`}
            className="flex items-baseline gap-3 px-2 py-1.5 rounded-md hover:bg-panou-inalt"
            title={piesa.arePreview ? undefined : "Fără preview disponibil"}
          >
            <span className="font-mono text-[11px] text-slab w-5 text-right flex-shrink-0">
              {i + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`block truncate text-sm ${piesa.arePreview ? "text-crem" : "text-slab"}`}
              >
                {piesa.titlu}
              </span>
              {/* Artistul apare doar dacă diferă de al albumului (invitați, compilații) */}
              {piesa.artist !== artistAlbum && (
                <span className="block truncate text-[11px] text-stins">{piesa.artist}</span>
              )}
            </span>
            <span className="font-mono text-[11px] text-slab flex-shrink-0">
              {formateazaDurata(piesa.durata)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}