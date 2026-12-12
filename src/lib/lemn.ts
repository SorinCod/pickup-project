import type { CSSProperties } from "react";

// Texturile de lemn folosite la bibliotecă și rafturi: o fotografie reală pentru perete
// și gradiente CSS pentru scânduri. Le ținem într-un singur loc, ca toate rafturile să arate la fel.

// Peretele din spate al bibliotecii: fotografie de stejar (Poly Haven, CC0),
// „băițuită” în CSS spre un maro cald și închis, ca textul crem să rămână lizibil.
export const PERETE_LEMN: CSSProperties = {
  // Culoarea de rezervă: se vede cât timp se încarcă imaginea (sau dacă lipsește).
  backgroundColor: "#3f2616",
  backgroundImage: [
    // 1. sus: lumină caldă de sus, umbră jos
    "linear-gradient(180deg, rgba(255,214,160,0.10) 0%, rgba(0,0,0,0.30) 100%)",
    // 2. „baițul”: o culoare plină, amestecată prin multiply cu fotografia de dedesubt
    "linear-gradient(#6b3d1f, #6b3d1f)",
    // 3. jos: fotografia de lemn
    'url("/texturi/lemn-perete.webp")',
  ].join(", "),
  // Câte o valoare pentru fiecare strat, în aceeași ordine.
  backgroundSize: "auto, auto, 768px",
  backgroundRepeat: "no-repeat, no-repeat, repeat",
  // Cum se amestecă fiecare strat cu ce e sub el: baițul întunecă lemnul păstrându-i fibra.
  backgroundBlendMode: "normal, multiply, normal",
  boxShadow: "inset 0 0 40px rgba(0,0,0,0.45), 0 18px 40px -18px rgba(50,32,18,0.55)",
};

// Scândura poliței: lemn mai deschis, cu fibra pe orizontală și o muchie luminată sus.
export const SCANDURA: CSSProperties = {
  height: "16px",
  backgroundColor: "#9a6438",
  backgroundImage: [
    "repeating-linear-gradient(0deg, rgba(0,0,0,0.07) 0px, rgba(0,0,0,0.07) 1px, transparent 1px, transparent 4px)",
    "linear-gradient(180deg, #c48a55 0%, #9a6438 35%, #6e4227 100%)",
  ].join(", "),
  boxShadow: "0 1px 0 rgba(255,230,190,0.35) inset, 0 10px 14px -4px rgba(0,0,0,0.55)",
  borderRadius: "3px",
};

// Culorile de text pe lemn închis.
export const TEXT_PE_LEMN = "#f4eee1";
export const TEXT_PE_LEMN_STINS = "#c9b596";