"use client";

import { useEffect, useState } from "react";
import { cautaAlbume, preiaAlbumDupaId, type Album } from "@/lib/albums";
import { useColectie } from "@/store/colectie";
import CardAlbum from "@/components/CardAlbum";

const ID_URI_IMPLICITE = ["78808872", "12114240", "265280732", "14880659"];

type DescoperaProps = {
  onDeschide: (album: Album) => void;
};

export default function Descopera({ onDeschide }: DescoperaProps) {
  const [cautare, setCautare] = useState("");
  const [albume, setAlbume] = useState<Album[]>([]);
  const [seIncarca, setSeIncarca] = useState(false);
  const [eroare, setEroare] = useState(false);
  // Pentru ce text am primit ultimele rezultate (ca să știm când afișăm „niciun rezultat”).
  const [cautareRezultate, setCautareRezultate] = useState("");

  // Din store citim doar colecția, ca să marcăm albumele deja adăugate.
  const colectie = useColectie((s) => s.colectie);

  useEffect(() => {
    // Steguleț: dacă utilizatorul a tastat altceva între timp,
    // răspunsul vechi nu mai are voie să suprascrie raftul.
    let anulat = false;

    if (!cautare.trim()) {
      Promise.all(ID_URI_IMPLICITE.map((id) => preiaAlbumDupaId(id))).then((rezultate) => {
        if (anulat) return;
        setAlbume(rezultate.filter((a): a is Album => a !== null));
        setEroare(false);
        setSeIncarca(false);
        setCautareRezultate("");
      });
      return () => {
        anulat = true;
      };
    }

    const timer = setTimeout(async () => {
      setSeIncarca(true);
      setEroare(false);
      try {
        const rezultate = await cautaAlbume(cautare);
        if (anulat) return;
        setAlbume(rezultate);
        setCautareRezultate(cautare);
      } catch {
        if (anulat) return;
        setAlbume([]);
        setEroare(true);
      } finally {
        if (!anulat) setSeIncarca(false);
      }
    }, 400);

    return () => {
      anulat = true;
      clearTimeout(timer);
    };
  }, [cautare]);

  const faraRezultate =
    !seIncarca && !eroare && cautareRezultate.trim() !== "" && albume.length === 0;

  return (
    <div className="flex flex-col gap-4 min-h-0 h-full">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={cautare}
          onChange={(e) => setCautare(e.target.value)}
          placeholder="Caută artist sau album"
          className="flex-grow px-4 py-3 rounded-xl border border-linie bg-panou text-sm text-crem"
        />

        <div className="relative group flex-shrink-0">
          <button
            type="button"
            aria-label="Instrucțiuni de folosire"
            className="w-8 h-8 rounded-full border border-linie bg-panou text-stins text-sm font-semibold flex items-center justify-center"
          >
            i
          </button>

          <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-linie bg-panou-inalt text-crem text-xs p-4 shadow-xl shadow-black/50 flex flex-col gap-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity z-10">
            <div>1. Caută albumul tău preferat</div>
            <div>2. Selectează-l și trage discul pe pick-up</div>
            <div>3. Bucură-te de muzică!</div>
          </div>
        </div>
      </div>

      {seIncarca && <div className="text-sm text-stins">Se caută...</div>}

      {eroare && (
        <div className="rounded-xl border border-[rgba(224,160,64,0.35)] bg-panou-inalt p-4 text-sm text-chihlimbar">
          Nu am putut contacta Deezer. Verifică internetul și încearcă din nou.
        </div>
      )}

      {faraRezultate && (
        <div className="text-sm text-stins">
          Niciun album găsit pentru „{cautareRezultate}”.
        </div>
      )}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-5 overflow-y-auto pr-1 pb-4">
        {albume.map((album) => (
          <CardAlbum
            key={album.id}
            album={album}
            inColectie={album.id in colectie}
            onClick={() => onDeschide(album)}
          />
        ))}
      </div>
    </div>
  );
}