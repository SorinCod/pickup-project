import type { CSSProperties } from "react";

// Texturi de lemn făcute doar din CSS (gradiente), folosite la bibliotecă și rafturi.
// Le ținem într-un singur loc, ca toate rafturile să arate la fel.

// Peretele din spate al bibliotecii: lemn închis, cu fibra pe verticală.
export const PERETE_LEMN: CSSProperties = {
  backgroundColor: "#3f2616",
  backgroundImage: [
    // fibra lemnului: dungi fine, neregulate
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 2px, transparent 2px, transparent 9px)",
    "repeating-linear-gradient(90deg, rgba(0,0,0,0.06) 0px, rgba(0,0,0,0.06) 1px, transparent 1px, transparent 23px)",
    // lumină caldă de sus, umbră jos
    "linear-gradient(180deg, rgba(255,214,160,0.08) 0%, rgba(0,0,0,0.25) 100%)",
  ].join(", "),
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