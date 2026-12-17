import { Sparkle } from "./Kings";
import { P } from "./palette";

/**
 * Sello de certificación de los Reyes Magos. Solo aparece en lo que se imprime desde caja.
 * `size` es el ancho en cqw de la hoja donde va.
 */
export function Seal({ code, year, size, style }: { code: string; year: number; size: number; style?: React.CSSProperties }) {
  const id = `seal-${code.replace(/[^A-Z0-9]/g, "")}-${Math.round(size * 10)}`;
  const n = 24; // picos del borde
  const edge = Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n;
    const r = i % 2 === 0 ? 100 : 92;
    return `${(100 + r * Math.sin(a)).toFixed(1)},${(100 - r * Math.cos(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <div className="pointer-events-none absolute" style={{ width: `${size}cqw`, aspectRatio: "1", transform: "rotate(-12deg)", ...style }} aria-label={`Sello de certificación ${code}`}>
      <svg viewBox="0 0 200 200" className="h-full w-full">
        <defs>
          <path id={`${id}-ring`} d="M100,100 m-64,0 a64,64 0 1,1 128,0 a64,64 0 1,1 -128,0" />
          <radialGradient id={`${id}-wax`} cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#d23b4a" />
            <stop offset="1" stopColor="#8e1426" />
          </radialGradient>
        </defs>
        <polygon points={edge} fill={`url(#${id}-wax)`} />
        <circle cx="100" cy="100" r="84" fill="none" stroke={P.goldLight} strokeWidth="2.5" />
        <circle cx="100" cy="100" r="50" fill="none" stroke={P.goldLight} strokeWidth="2" />
        <text fill="#fff4cf" fontFamily="var(--font-title), serif" fontSize="13" fontWeight="700" letterSpacing="1.6">
          <textPath href={`#${id}-ring`} startOffset="0">SELLO OFICIAL · REYES MAGOS · {year} ·</textPath>
        </text>
        <Sparkle x={100} y={86} r={22} fill={P.goldLight} />
        <text x="100" y="128" textAnchor="middle" fill="#fff4cf" fontFamily="ui-monospace, monospace" fontSize="13" fontWeight="700" letterSpacing="1">
          {code}
        </text>
      </svg>
    </div>
  );
}
