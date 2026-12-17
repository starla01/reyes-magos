import { Parallax } from "./Parallax";

// Escena de Día de Reyes dibujada para el proyecto: cielo, estrellitas de colores,
// estrella de Belén, pesebre y los tres Reyes Magos en camello. Formas planas y simples.

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const STAR_COLORS = ["#ffffff", "#fde68a", "#fbcfe8", "#a5f3fc", "#ffffff", "#ffffff"];

/** Estrellitas de cuatro puntas, algunas de color, con parpadeo. */
function Twinkles({ count, seed, size }: { count: number; seed: number; size: number }) {
  const r = rng(seed);
  return (
    <svg className="absolute inset-0 h-full w-full" aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const x = r() * 100;
        const y = r() * 70;
        const s = size * (0.4 + r() * 0.8);
        const c = STAR_COLORS[Math.floor(r() * STAR_COLORS.length)];
        const delay = r() * 4;
        return (
          <svg key={i} x={`${x}%`} y={`${y}%`} overflow="visible">
            <path
              className="twinkle"
              style={{ animationDelay: `${delay}s` }}
              d={`M0,${-s} Q${s * 0.15},${-s * 0.15} ${s},0 Q${s * 0.15},${s * 0.15} 0,${s} Q${-s * 0.15},${s * 0.15} ${-s},0 Q${-s * 0.15},${-s * 0.15} 0,${-s} Z`}
              fill={c}
            />
          </svg>
        );
      })}
    </svg>
  );
}

/** Camello con su Rey. `robe` y `accent` dan el color de cada Rey. */
function KingOnCamel({ x, y, s, robe, accent, crown = "#fcd34d" }: { x: number; y: number; s: number; robe: string; accent: string; crown?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* camello */}
      <g fill="#1b1236">
        <path d="M-58,-4 C-60,-30 -38,-44 -22,-36 C-14,-52 6,-52 14,-36 C24,-34 30,-30 34,-22 L46,-50 C48,-58 58,-62 66,-58 L74,-54 C76,-50 72,-48 68,-49 L62,-48 L52,-14 C48,-2 40,4 30,4 L-48,4 Z" />
        <rect x="-50" y="0" width="6" height="40" rx="3" />
        <rect x="-36" y="0" width="6" height="40" rx="3" />
        <rect x="18" y="0" width="6" height="40" rx="3" />
        <rect x="30" y="0" width="6" height="40" rx="3" />
      </g>
      {/* manta */}
      <path d="M-26,-38 L12,-38 L16,-14 L-30,-14 Z" fill={accent} opacity="0.9" />
      {/* rey */}
      <path d="M-18,-40 L4,-40 L8,-74 C8,-80 -22,-80 -22,-74 Z" fill={robe} />
      <circle cx="-7" cy="-88" r="9" fill="#f5d0a9" />
      <path d="M-17,-94 L-17,-106 L-12,-99 L-7,-109 L-2,-99 L3,-106 L3,-94 Z" fill={crown} />
      {/* regalo */}
      <rect x="4" y="-62" width="12" height="10" rx="1.5" fill={crown} />
    </g>
  );
}

/** Pesebre minimalista con luz cálida. */
function Manger({ x, y, id }: { x: number; y: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="-30" rx="120" ry="70" fill={`url(#${id}-warm)`} />
      <path d="M-80,-70 L0,-120 L80,-70" fill="none" stroke="#2a1c4f" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="-70" y="-72" width="10" height="72" fill="#2a1c4f" />
      <rect x="60" y="-72" width="10" height="72" fill="#2a1c4f" />
      {/* María y José */}
      <path d="M-44,0 L-38,-40 C-36,-52 -20,-52 -18,-40 L-12,0 Z" fill="#60a5fa" />
      <circle cx="-28" cy="-54" r="8" fill="#f5d0a9" />
      <path d="M12,0 L18,-46 C20,-58 38,-58 40,-46 L46,0 Z" fill="#a16207" />
      <circle cx="29" cy="-60" r="8" fill="#f5d0a9" />
      {/* cuna con el Niño */}
      <path d="M-14,0 L-10,-14 L10,-14 L14,0 Z" fill="#92400e" />
      <ellipse cx="0" cy="-17" rx="9" ry="5" fill="#fff7ed" />
      <circle cx="0" cy="-17" r="14" fill="#fde68a" opacity="0.35" />
    </g>
  );
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-warm`}>
        <stop offset="0%" stopColor="#fde68a" stopOpacity="0.85" />
        <stop offset="60%" stopColor="#fb923c" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fde68a" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${id}-halo`}>
        <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.95" />
        <stop offset="40%" stopColor="#fbbf24" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** Estrella de Belén con su haz, siempre alineada sobre el pesebre. */
function BethlehemStar({ x, y, size, id }: { x: number; y: number; size: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0,0 L${-size * 0.9},${330 - y} L${size * 0.9},${330 - y} Z`} fill={`url(#${id}-beam)`} />
      <g className="glow" style={{ transformBox: "fill-box" }}>
        <circle r={size} fill={`url(#${id}-halo)`} />
        <path transform={`scale(${size / 100})`} d="M0,-90 Q6,-6 90,0 Q6,6 0,90 Q-6,6 -90,0 Q-6,-6 0,-90 Z" fill="#fff7d6" />
      </g>
    </g>
  );
}

function Foreground({ wide = false, className }: { wide?: boolean; className: string }) {
  const id = wide ? "w" : "m";
  return (
    <svg className={`absolute inset-0 h-full w-full ${className}`} viewBox={wide ? "0 0 1440 400" : "0 0 420 400"} preserveAspectRatio="xMidYMax slice" aria-hidden>
      <Defs id={id} />
      {wide ? (
        <>
          <BethlehemStar id={id} x={1060} y={90} size={60} />
          <path d="M0,320 C260,280 520,300 760,310 C1000,320 1200,290 1440,300 L1440,400 L0,400 Z" fill="#241544" />
          <Manger id={id} x={1060} y={322} />
          <KingOnCamel x={360} y={300} s={0.95} robe="#ef4444" accent="#fbbf24" />
          <KingOnCamel x={540} y={306} s={0.95} robe="#10b981" accent="#f472b6" />
          <KingOnCamel x={720} y={312} s={0.95} robe="#8b5cf6" accent="#22d3ee" />
          <path d="M0,360 C360,340 720,370 1080,350 C1260,342 1360,350 1440,356 L1440,400 L0,400 Z" fill="#150c2e" />
        </>
      ) : (
        <>
          <BethlehemStar id={id} x={330} y={110} size={40} />
          <path d="M0,320 C120,295 260,305 420,300 L420,400 L0,400 Z" fill="#241544" />
          <g transform="translate(330 322) scale(0.75) translate(-330 -322)">
            <Manger id={id} x={330} y={322} />
          </g>
          <KingOnCamel x={50} y={316} s={0.55} robe="#ef4444" accent="#fbbf24" />
          <KingOnCamel x={128} y={320} s={0.55} robe="#10b981" accent="#f472b6" />
          <KingOnCamel x={206} y={324} s={0.55} robe="#8b5cf6" accent="#22d3ee" />
          <path d="M0,360 C140,345 280,365 420,355 L420,400 L0,400 Z" fill="#150c2e" />
        </>
      )}
    </svg>
  );
}

/** Escena completa con parallax (SPECS 7.1 v2.4). */
export function Scene({ children }: { children: React.ReactNode }) {
  return (
    <Parallax className="relative isolate overflow-hidden">
      {/* cielo: azul noche → violeta → horizonte cálido */}
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#0b1030_0%,#1e1550_45%,#4a2468_72%,#b4536b_92%,#f59e5b_100%)]" />

      <div className="parallax-layer absolute inset-0 -z-10" style={{ ["--depth" as string]: 0.45 }}>
        <Twinkles count={70} seed={3} size={3} />
      </div>
      <div className="parallax-layer absolute inset-0 -z-10" style={{ ["--depth" as string]: 0.3 }}>
        <Twinkles count={18} seed={11} size={7} />
      </div>

      {/* escena inferior: versión ancha (escritorio) y compacta (teléfono) */}
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[48%] min-h-[280px]">
        <svg className="parallax-layer absolute inset-0 h-full w-full" style={{ ["--depth" as string]: 0.12 }} viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden>
          <path d="M0,250 C220,190 420,210 640,240 C860,270 1100,180 1440,220 L1440,400 L0,400 Z" fill="#3a1f5c" />
        </svg>
        <Foreground wide className="hidden md:block" />
        <Foreground className="md:hidden" />
      </div>

      {children}
    </Parallax>
  );
}
