import { Cinzel, Dancing_Script, Fredoka, Great_Vibes } from "next/font/google";

// Tipografías del set de impresión (SPECS 7.5c).
export const scriptFont = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-script" }); // nombres y firmas
export const handFont = Dancing_Script({ subsets: ["latin"], variable: "--font-hand" }); // cuerpo de la carta
export const titleFont = Cinzel({ subsets: ["latin"], variable: "--font-title" }); // títulos formales
export const roundFont = Fredoka({ weight: "700", subsets: ["latin"], variable: "--font-round" }); // letras para colorear

export const printFontVars = [scriptFont, handFont, titleFont, roundFont].map((f) => f.variable).join(" ");
