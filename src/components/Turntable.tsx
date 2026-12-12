"use client";

import { useEffect, useRef, useState } from "react";
import type { Album } from "@/lib/albums";
import { preiaPreviewAlbum } from "@/lib/albums";

type TurntableProps = {
  album: Album | null;
  onDropAlbum: (id: string) => void;
};

export default function Turntable({ album, onDropAlbum }: TurntableProps) {
  const [playing, setPlaying] = useState(false);
  const [tragePeDeasupra, setTragePeDeasupra] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [volum, setVolum] = useState(0.8);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Când se schimbă albumul, oprim redarea și uităm preview-ul vechi.
  // Facem asta în timpul randării (modelul recomandat de React),
  // nu într-un useEffect, ca să evităm o randare în plus.
  const [albumAnterior, setAlbumAnterior] = useState(album);
  if (album !== albumAnterior) {
    setAlbumAnterior(album);
    setPlaying(false);
    setPreviewUrl(null);
  }

  const armAngle = playing ? -18 : 0;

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

  return (
    <div
      className="w-[560px] rounded-3xl overflow-hidden mx-auto"
      style={{
        background: "linear-gradient(155deg, #8a5a34 0%, #6e4227 55%, #57321d 100%)",
        boxShadow:
          "0 8px 10px rgba(50,32,18,0.25), 0 35px 50px -15px rgba(50,32,18,0.4)",
      }}
    >
      <audio ref={audioRef} src={previewUrl ?? undefined} onEnded={() => setPlaying(false)} />

      {/* Zona platanului: 560px lățime totală */}
      <div
        className="relative w-full h-[500px]"
        onDragOver={(e) => {
          e.preventDefault();
          setTragePeDeasupra(true);
        }}
        onDragLeave={() => setTragePeDeasupra(false)}
        onDrop={handleDrop}
      >
        {/* Banda difuzorului, partea stângă — are acum spațiul ei propriu, de 60px */}
        <div
          className="absolute rounded-xl"
          style={{
            left: "10px",
            top: "5%",
            width: "44px",
            height: "90%",
            backgroundImage:
              "radial-gradient(rgba(0,0,0,0.32) 1.1px, transparent 1.1px)",
            backgroundSize: "7px 7px",
            backgroundColor: "#4e2e19",
            opacity: 0.55,
          }}
        />

        {/* Sub-zona discului: exact cea veche (500x500), doar mutată să înceapă după bandă */}
        <div
          className="absolute"
          style={{ right: 0, top: 0, width: "500px", height: "500px" }}
        >
          {/* Mat-ul platanului */}
          <div
            className="absolute rounded-full"
            style={{
              left: "10%",
              top: "6%",
              width: "84%",
              height: "84%",
              background: "#3b2a1c",
              boxShadow: tragePeDeasupra
                ? "0 0 0 4px #c97a3a, inset 0 0 0 1px rgba(255,255,255,0.05)"
                : "inset 0 0 0 1px rgba(255,255,255,0.05)",
              transition: "box-shadow 0.2s ease",
            }}
          />

          {/* Discul de vinil */}
          <div
            className="absolute"
            style={{
              left: "13%",
              top: "9%",
              width: "78%",
              height: "78%",
              animation: playing ? "spin 2.6s linear infinite" : "none",
            }}
          >
            <svg viewBox="0 0 400 400" width="100%" height="100%">
              <circle cx="200" cy="200" r="198" fill="#17140f" />
              <circle cx="200" cy="200" r="180" fill="none" stroke="rgba(255,255,255,0.05)" />
              <circle cx="200" cy="200" r="160" fill="none" stroke="rgba(255,255,255,0.045)" />
              <circle cx="200" cy="200" r="140" fill="none" stroke="rgba(255,255,255,0.05)" />
              <circle cx="200" cy="200" r="120" fill="none" stroke="rgba(255,255,255,0.04)" />
            </svg>

            {album ? (
              <img
                src={album.coverUrl}
                alt={album.titlu}
                className="absolute rounded-full object-cover"
                style={{
                  left: "50%",
                  top: "50%",
                  width: "40%",
                  height: "40%",
                  transform: "translate(-50%, -50%)",
                }}
              />
            ) : (
              <div
                className="absolute rounded-full"
                style={{
                  left: "50%",
                  top: "50%",
                  width: "40%",
                  height: "40%",
                  transform: "translate(-50%, -50%)",
                  background: "#2b2118",
                }}
              />
            )}

            <div
              className="absolute rounded-full"
              style={{
                left: "50%",
                top: "50%",
                width: "2.4%",
                height: "2.4%",
                transform: "translate(-50%, -50%)",
                background: "#231a10",
              }}
            />
          </div>

          {/* Pivotul brațului */}
          <div
            className="absolute rounded-full"
            style={{
              right: "6%",
              top: "6%",
              width: "14%",
              height: "14%",
              background: "radial-gradient(circle at 35% 32%, #c4956a, #6e4227 70%)",
              boxShadow: "0 3px 8px rgba(0,0,0,0.3)",
            }}
          />

          {/* Brațul propriu-zis */}
          <div
            className="absolute"
            style={{
              right: "11%",
              top: "12%",
              width: "56%",
              height: "10px",
              transformOrigin: "right center",
              transform: `rotate(${armAngle}deg)`,
              transition: "transform 0.6s ease",
            }}
          >
            <div
              className="absolute rounded-full"
              style={{
                left: 0,
                top: "3px",
                width: "88%",
                height: "4px",
                background: "linear-gradient(90deg, #d8cbb5, #a99a82)",
              }}
            />

            <div
              className="absolute"
              style={{
                left: "0%",
                top: "-7px",
                transform: playing ? "translateY(0px)" : "translateY(-7px)",
                transition: "transform 0.4s ease",
              }}
            >
              <div
                className="absolute rounded"
                style={{
                  width: "28px",
                  height: "18px",
                  background: "#2b2118",
                  boxShadow: playing
                    ? "0 2px 3px rgba(0,0,0,0.3)"
                    : "0 9px 8px rgba(0,0,0,0.35)",
                  transition: "box-shadow 0.4s ease",
                }}
              />
              <div
                className="absolute rounded-full"
                style={{
                  left: "-6px",
                  top: "6px",
                  width: "6px",
                  height: "6px",
                  background: "#c97a3a",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Banda de control, direct pe lemn */}
      <div
        className="flex items-center justify-center gap-8"
        style={{ height: "110px", borderTop: "1px solid rgba(255,255,255,0.08)" }}
      >
        <button
          onClick={() => setPlaying(!playing)}
          disabled={!album || !previewUrl}
          className="w-14 h-14 rounded-lg flex items-center justify-center disabled:opacity-40"
          style={{ background: playing ? "#c97a3a" : "#3b2a1c", color: "#f4eee1" }}
        >
          {playing ? "❚❚" : "▶"}
        </button>

        {/* Slider-ul de volum */}
        <div className="flex items-center gap-3">
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="#f4eee1"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: 0.8 }}
            aria-hidden="true"
          >
            <path d="M11 5 6 9H2v6h4l5 4V5z" fill="#f4eee1" />
            {volum > 0 && <path d="M15.5 8.5a5 5 0 0 1 0 7" />}
            {volum > 0.5 && <path d="M19 5a10 10 0 0 1 0 14" />}
          </svg>

          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volum}
            onChange={(e) => setVolum(Number(e.target.value))}
            aria-label="Volum"
            className="w-36 cursor-pointer accent-[#c97a3a]"
          />
        </div>
      </div>
    </div>
  );
}