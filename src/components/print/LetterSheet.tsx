import { King, OctoStar, Sparkle } from "./Kings";
import { P } from "./palette";
import { Seal } from "./Seal";
import type { SealInfo } from "@/lib/seal";
import { Sheet } from "./Sheet";

// Carta principal de los Reyes (SPECS 7.5 y 7.5c-1). Marco propio azul y dorado con arco.
const WINDOW =
  "M112,1000 L112,330 C112,262 190,246 250,226 C318,203 392,186 425,128 C458,186 532,203 600,226 C660,246 738,262 738,330 L738,1000 Z";

export type LetterProps = {
  greeting: string;
  body: string;
  closing?: string;
  folioCode?: string | null;
  orderNumber?: string | null;
  qrSvg?: string | null;
  eventName?: string;
  /** Sello de certificación: solo lo pasa la impresión de caja. */
  seal?: SealInfo | null;
};

export function LetterSheet({ greeting, body, closing = "Con todo nuestro cariño,", folioCode, orderNumber, qrSvg, seal }: LetterProps) {
  // Ajusta el tamaño de letra al largo del mensaje para que siempre quepa en el arco.
  const len = body.length;
  const size = len > 1100 ? 2.2 : len > 900 ? 2.4 : len > 700 ? 2.6 : 2.8;

  return (
    <Sheet label="Carta de los Reyes Magos">
      <svg viewBox="0 0 850 1100" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <pattern id="tile" width="44" height="44" patternUnits="userSpaceOnUse">
            <rect width="44" height="44" fill={P.blue} />
            <Sparkle x={22} y={22} r={8} fill={P.gold} />
            <circle cx="0" cy="0" r="2.2" fill="#ffffff" opacity="0.65" />
            <circle cx="44" cy="0" r="2.2" fill="#ffffff" opacity="0.65" />
            <circle cx="0" cy="44" r="2.2" fill="#ffffff" opacity="0.65" />
            <circle cx="44" cy="44" r="2.2" fill="#ffffff" opacity="0.65" />
          </pattern>
          <clipPath id="win">
            <path d={WINDOW} />
          </clipPath>
          <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.45" stopColor="#fff3c4" />
            <stop offset="1" stopColor="#f7c873" />
          </linearGradient>
        </defs>

        {/* marco azul con motivo de estrellas */}
        <path d={`M30,30 H820 V1070 H30 Z ${WINDOW}`} fill="url(#tile)" fillRule="evenodd" />
        <rect x="30" y="30" width="790" height="1040" fill="none" stroke={P.gold} strokeWidth="6" />
        <rect x="42" y="42" width="766" height="1016" fill="none" stroke={P.goldLight} strokeWidth="1.5" />
        <path d={WINDOW} fill="none" stroke={P.gold} strokeWidth="7" />
        <path d={WINDOW} fill="none" stroke={P.goldLight} strokeWidth="1.5" transform="translate(425 564) scale(0.982) translate(-425 -564)" />

        {/* rosetas de las esquinas superiores */}
        {[112, 738].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="118" r="44" fill={P.blueDark} stroke={P.gold} strokeWidth="4" />
            <OctoStar x={cx} y={118} r={30} fill="none" stroke={P.goldLight} sw={2} />
            <Sparkle x={cx} y={118} r={14} fill={P.goldLight} />
          </g>
        ))}

        {/* escena al pie, dentro del arco */}
        <g clipPath="url(#win)">
          <rect x="100" y="760" width="650" height="250" fill="url(#dawn)" />
          <path d="M100,940 C220,900 330,915 430,930 C560,950 650,905 750,915 L750,1010 L100,1010 Z" fill="#e0a35c" />
          <path d="M100,970 C260,950 420,975 560,962 C650,955 710,960 750,965 L750,1010 L100,1010 Z" fill="#c4783a" />
          <King kind="melchor" x={285} y={992} s={0.8} />
          <King kind="gaspar" x={425} y={986} s={0.84} />
          <King kind="baltasar" x={565} y={992} s={0.8} />
          <Sparkle x={180} y={890} r={6} fill="#fff" />
          <Sparkle x={680} y={870} r={8} fill="#fff" />
        </g>

        {/* estrella de Belén */}
        <Sparkle x={425} y={212} r={30} fill={P.gold} />
        <Sparkle x={425} y={212} r={12} fill="#fff7d6" />

        {/* pie: folio o pedido */}
        {!folioCode && orderNumber && (
          <text x="780" y="1050" textAnchor="end" fill={P.goldLight} opacity="0.7" fontFamily="ui-monospace, monospace" fontSize="11">
            {orderNumber}
          </text>
        )}
      </svg>

      {folioCode && (
        <div className="absolute inset-x-0 flex justify-center" style={{ top: "64.5%" }}>
          <div className="flex items-center gap-[1.6cqw] rounded-[1cqw] border-[0.35cqw] bg-white px-[2cqw] py-[1.2cqw]" style={{ borderColor: P.gold }}>
            {qrSvg && <div className="h-[8cqw] w-[8cqw]" dangerouslySetInnerHTML={{ __html: qrSvg }} />}
            <div className="text-left">
              <p style={{ fontFamily: "var(--font-title)", fontSize: "1.3cqw", letterSpacing: "0.25em", color: P.blue }}>FOLIO PARA LA RIFA</p>
              <p className="font-mono font-semibold" style={{ fontSize: "3.4cqw", color: P.ink }}>{folioCode}</p>
              <p style={{ fontSize: "1.25cqw", color: "#555" }}>Consérvalo: participa en la rifa gratuita</p>
            </div>
          </div>
        </div>
      )}

      {seal && <Seal code={seal.code} year={seal.year} size={16} style={{ left: "71%", top: "74%" }} />}

      {/* texto dentro del arco */}
      <div
        className="absolute flex flex-col justify-center text-center"
        style={{ left: "16.5%", right: "16.5%", top: "22.5%", bottom: folioCode ? "38%" : "25%", fontFamily: "var(--font-hand)", fontSize: `${size}cqw`, lineHeight: 1.38 }}
      >
        <p style={{ fontSize: "1.15em", fontWeight: 600 }}>{greeting}</p>
        <p className="mt-[0.6em] text-balance">{body}</p>
        <p className="mt-[0.6em]">{closing}</p>
        <div className="mt-[0.2em] flex justify-center gap-[2.2em]" style={{ fontFamily: "var(--font-script)", fontSize: "1.6em", color: P.blue }}>
          <span>Melchor</span>
          <span>Gaspar</span>
          <span>Baltasar</span>
        </div>
      </div>
    </Sheet>
  );
}
