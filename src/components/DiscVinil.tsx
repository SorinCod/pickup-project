"use client";

type DiscVinilProps = {
  coverUrl: string;
  titlu: string;
  // true = se învârte (pe pick-up, în timpul redării); false = stă pe loc.
  seRoteste?: boolean;
};

// 33⅓ rotații pe minut = o rotație la 1,8 secunde.
const DURATA_ROTATIE = "1.8s";

// Discul de vinil cu coperta albumului ca etichetă.
// Folosit și pe pick-up, și în fișa albumului, ca să arate identic peste tot.
// Ocupă tot spațiul părintelui (părintele îi dă mărimea).
export default function DiscVinil({ coverUrl, titlu, seRoteste = false }: DiscVinilProps) {
  return (
    <div className="relative w-full h-full">
      {/* Discul și eticheta: se rotesc împreună */}
      <div
        className="absolute inset-0"
        style={{
          animation: `spin ${DURATA_ROTATIE} linear infinite`,
          // „paused” oprește discul pe loc (cu „none” ar sări înapoi la 0°).
          animationPlayState: seRoteste ? "running" : "paused",
          filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.5))",
        }}
      >
        <img
          src="/pickup/disc.webp"
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full"
        />
        <img
          src={coverUrl}
          alt={titlu}
          draggable={false}
          className="absolute rounded-full object-cover"
          style={{
            left: "50%",
            top: "50%",
            width: "36%",
            height: "36%",
            transform: "translate(-50%, -50%)",
            boxShadow: "0 0 0 2px rgba(0,0,0,0.35)",
          }}
        />
        {/* Gaura din centru, cu axul */}
        <div
          className="absolute rounded-full"
          style={{
            left: "50%",
            top: "50%",
            width: "2.6%",
            height: "2.6%",
            transform: "translate(-50%, -50%)",
            background: "radial-gradient(circle at 35% 35%, #e8e2d6, #8d8577 70%)",
            boxShadow: "0 0 0 1.5px rgba(0,0,0,0.55)",
          }}
        />
      </div>

      {/* Reflexia de lumină: NU se rotește (lumina din cameră stă pe loc).
          E ascunsă peste etichetă cu o mască radială. */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background:
            "conic-gradient(from 300deg, transparent 0deg, rgba(255,255,255,0.13) 18deg, transparent 42deg, transparent 180deg, rgba(255,255,255,0.1) 198deg, transparent 222deg, transparent 360deg)",
          mixBlendMode: "screen",
          WebkitMaskImage: "radial-gradient(circle, transparent 0 19%, #000 21%)",
          maskImage: "radial-gradient(circle, transparent 0 19%, #000 21%)",
        }}
      />
    </div>
  );
}