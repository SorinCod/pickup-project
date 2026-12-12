"use client";

import { useEffect, useRef, useState } from "react";
import type { Album } from "@/lib/albums";
import { preiaPreviewAlbum } from "@/lib/albums";
import DiscVinil from "@/components/DiscVinil";

type TurntableProps = {
  album: Album | null;
  onDropAlbum: (id: string) => void;
};

// ---------- Geometria pick-up-ului ----------
// Pick-up-ul e făcut din 4 imagini puse una peste alta (în public/pickup/):
// corpul (fix), platanul (fix), discul (se rotește) și brațul (se rotește în jurul pivotului).
// Pozițiile sunt măsurate în pixelii imaginii originale a corpului (1202 × 1309)
// și scalate la mărimea afișată (560 × 610).

const LATIME = 560;
const INALTIME = 610;
const S = LATIME / 1202; // pixeli afișați per pixel din imaginea originală a corpului

const CENTRU = { x: 650 * S, y: 527 * S }; // centrul adânciturii pentru platan
const D_PLATAN = 826 * S;
const D_DISC = D_PLATAN * 0.95;
const PIVOT = { x: 1047 * S, y: 143 * S }; // placa de alamă din dreapta sus
const SUS_BANDA = 1060 * S; // unde începe banda de control de jos

// Brațul: imaginea (716 × 239) are pivotul la 85,54% / 49,31% din ea.
const BRAT_L = 358;
const BRAT_H = 119.3;
const BRAT_ORIGINE = { x: 0.8554, y: 0.4931 };

// Unghiurile brațului (calculate din geometrie, ca acul să cadă exact pe disc).
const UNGHI_REPAUS = -95; // în repaus: lângă platan, ușor spre exterior
const UNGHI_INCEPUT = -76.9; // acul pe marginea exterioară a șanțurilor
const UNGHI_FINAL = -57.7; // acul lângă etichetă, la finalul piesei

export default function Turntable({ album, onDropAlbum }: TurntableProps) {
  const [playing, setPlaying] = useState(false);
  const [tragePeDeasupra, setTragePeDeasupra] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [volum, setVolum] = useState(0.8);
  // Cât s-a ascultat din piesă (0–1): brațul înaintează spre centru odată cu ea.
  const [progres, setProgres] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Când se schimbă albumul, oprim redarea și uităm preview-ul vechi.
  // Facem asta în timpul randării (modelul recomandat de React),
  // nu într-un useEffect, ca să evităm o randare în plus.
  const [albumAnterior, setAlbumAnterior] = useState(album);
  if (album !== albumAnterior) {
    setAlbumAnterior(album);
    setPlaying(false);
    setPreviewUrl(null);
    setProgres(0);
  }

  const unghiBrat = playing
    ? UNGHI_INCEPUT + (UNGHI_FINAL - UNGHI_INCEPUT) * progres
    : UNGHI_REPAUS;

  useEffect(() => {
    if (!album) return;

    let anulat = false;
    preiaPreviewAlbum(album.id).then((url) => {
      if (!anulat) setPreviewUrl(url);
    });

    return () => {
      anulat = true;
    };
  }, [album]);

  useEffect(() => {
    if (!audioRef.current) return;

    if (playing) {
      // play() întoarce un Promise care poate fi respins (ex: sursa nu s-a încărcat).
      audioRef.current.play().catch(() => setPlaying(false));
    } else {
      audioRef.current.pause();
    }
  }, [playing]);

  // Volumul e o proprietate a elementului <audio>, nu un atribut HTML,
  // așa că îl setăm direct pe element ori de câte ori se schimbă slider-ul.
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volum;
  }, [volum]);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setTragePeDeasupra(false);
    const id = e.dataTransfer.getData("text/plain");
    if (id) onDropAlbum(id);
  }

  function laTimp(e: React.SyntheticEvent<HTMLAudioElement>) {
    const a = e.currentTarget;
    if (a.duration > 0) setProgres(a.currentTime / a.duration);
  }

  // Un element așezat cu centrul într-un punct dat.
  const centrat = (x: number, y: number, d: number): React.CSSProperties => ({
    position: "absolute",
    left: x - d / 2,
    top: y - d / 2,
    width: d,
    height: d,
  });

  return (
    <div
      className="relative select-none"
      style={{
        width: LATIME,
        height: INALTIME,
        filter:
          "drop-shadow(0 8px 10px rgba(50,32,18,0.25)) drop-shadow(0 30px 28px rgba(50,32,18,0.3))",
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setTragePeDeasupra(true);
      }}
      onDragLeave={() => setTragePeDeasupra(false)}
      onDrop={handleDrop}
    >
      <audio
        ref={audioRef}
        src={previewUrl ?? undefined}
        onTimeUpdate={laTimp}
        onEnded={() => {
          setPlaying(false);
          setProgres(0);
        }}
      />

      {/* 1. Corpul din lemn (fix) */}
      <img
        src="/pickup/corp.webp"
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full"
      />

      {/* 2. Platanul (fix) */}
      <img
        src="/pickup/platan.webp"
        alt=""
        draggable={false}
        style={{
          ...centrat(CENTRU.x, CENTRU.y, D_PLATAN),
          filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.45))",
        }}
      />

      {/* Inel luminos cât timp tragi un disc deasupra pick-up-ului */}
      <div
        className="rounded-full pointer-events-none transition-opacity duration-200"
        style={{
          ...centrat(CENTRU.x, CENTRU.y, D_PLATAN + 10),
          boxShadow: "0 0 0 3px var(--color-chihlimbar), 0 0 26px 8px rgba(224,160,64,0.5)",
          opacity: tragePeDeasupra ? 1 : 0,
        }}
      />

      {/* 3. Discul cu coperta albumului ca etichetă (apare doar când e pus un album) */}
      {album && (
        <div
          key={album.id}
          className="animate-[aparitie_0.4s_ease-out]"
          style={centrat(CENTRU.x, CENTRU.y, D_DISC)}
        >
          <DiscVinil coverUrl={album.coverUrl} titlu={album.titlu} seRoteste={playing} />
        </div>
      )}

      {/* 4. Brațul: se rotește în jurul pivotului. Umbra e pe un strat separat care NU se rotește,
          ca lumina să vină mereu din aceeași parte; când acul e pe disc, umbra e mai mică. */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          filter: playing
            ? "drop-shadow(2px 3px 2px rgba(0,0,0,0.5))"
            : "drop-shadow(7px 12px 8px rgba(0,0,0,0.42))",
          transition: "filter 0.5s ease",
        }}
      >
        <img
          src="/pickup/brat.webp"
          alt=""
          draggable={false}
          style={{
            position: "absolute",
            width: BRAT_L,
            height: BRAT_H,
            left: PIVOT.x - BRAT_ORIGINE.x * BRAT_L,
            top: PIVOT.y - BRAT_ORIGINE.y * BRAT_H,
            transformOrigin: `${BRAT_ORIGINE.x * 100}% ${BRAT_ORIGINE.y * 100}%`,
            transform: `rotate(${unghiBrat}deg)`,
            transition: "transform 0.9s ease",
          }}
        />
      </div>

      {/* Banda de control, pe lemnul de jos */}
      <div
        className="absolute left-0 right-0 bottom-0 flex items-center justify-center gap-12"
        style={{ top: SUS_BANDA }}
      >
        {/* Butonul de redare: alamă periată, încastrată într-un locaș din lemn */}
        <div className="flex items-center gap-4">
          <div
            className="rounded-full p-[5px]"
            style={{
              // locașul adâncit din lemn
              background: "radial-gradient(circle, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0.25) 100%)",
              boxShadow: "inset 0 2px 4px rgba(0,0,0,0.8), 0 1px 0 rgba(255,230,190,0.2)",
            }}
          >
            <button
              onClick={() => setPlaying(!playing)}
              disabled={!album || !previewUrl}
              aria-label={playing ? "Pauză" : "Redă"}
              className="w-[52px] h-[52px] rounded-full flex items-center justify-center transition-[transform,box-shadow,filter] duration-150 enabled:hover:brightness-110 disabled:cursor-not-allowed"
              style={{
                // alamă periată: reflexii circulare (conic) + o boltă de lumină (radial)
                background: [
                  "radial-gradient(circle at 38% 30%, rgba(255,255,255,0.45), transparent 45%)",
                  "conic-gradient(from 20deg, #b8925a, #ecd6a2, #a57c45, #dcc18a, #9c7440, #e6cd98, #b8925a)",
                ].join(", "),
                border: "1px solid #6e4f26",
                // apăsat = coboară puțin și își pierde umbra
                transform: playing ? "translateY(1px) scale(0.97)" : "none",
                boxShadow: playing
                  ? "inset 0 2px 4px rgba(0,0,0,0.45)"
                  : "0 3px 5px rgba(0,0,0,0.55), inset 0 -2px 3px rgba(0,0,0,0.25)",
                filter: !album || !previewUrl ? "saturate(0.4) brightness(0.75)" : undefined,
              }}
            >
              {/* simbolul, „gravat” în alamă */}
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                {playing ? (
                  <g fill="#3b2a14">
                    <rect x="6" y="5" width="4" height="14" rx="1" />
                    <rect x="14" y="5" width="4" height="14" rx="1" />
                  </g>
                ) : (
                  <path d="M8 5.5v13l11-6.5z" fill="#3b2a14" />
                )}
              </svg>
            </button>
          </div>

          {/* Led-ul care se aprinde când cântă */}
          <div
            className="w-2 h-2 rounded-full transition-all duration-300"
            style={{
              background: playing ? "#ffb35c" : "#3a2414",
              boxShadow: playing
                ? "0 0 6px 2px rgba(255,170,80,0.75), inset 0 -1px 1px rgba(0,0,0,0.3)"
                : "inset 0 1px 2px rgba(0,0,0,0.8)",
            }}
          />
        </div>

        {/* Fader-ul de volum */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style={{ opacity: 0.8 }}>
              <path d="M11 5 6 9H2v6h4l5 4V5z" fill="#d9bf8a" />
            </svg>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volum}
              onChange={(e) => setVolum(Number(e.target.value))}
              aria-label="Volum"
              className="fader-alama w-40"
              style={{ "--umplut": `${volum * 100}%` } as React.CSSProperties}
            />
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style={{ opacity: 0.8 }}>
              <path d="M11 5 6 9H2v6h4l5 4V5z" fill="#d9bf8a" />
              <path
                d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"
                fill="none"
                stroke="#d9bf8a"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          {/* Etichetă „gravată” în lemn, ca la aparatele hi-fi */}
          <span
            className="text-[9px] font-semibold tracking-[0.3em]"
            style={{ color: "rgba(244,238,225,0.45)", textShadow: "0 1px 0 rgba(0,0,0,0.6)" }}
          >
            VOLUM
          </span>
        </div>
      </div>
    </div>
  );
}