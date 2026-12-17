import { P } from "./palette";

// Los tres Reyes Magos dibujados para el proyecto, en versión a color o en línea (para colorear).

type Variant = "color" | "line";
export type KingKind = "melchor" | "gaspar" | "baltasar";

const COLORS: Record<KingKind, { skin: string; beard: string; robe: string; cape: string; trim: string; hat: string }> = {
  melchor: { skin: "#f1c9a2", beard: "#f4f1ea", robe: "#b8322c", cape: "#f7efe0", trim: P.gold, hat: P.gold },
  gaspar: { skin: "#e3b387", beard: "#7a4a24", robe: "#2a4b9c", cape: "#e39a2d", trim: P.goldLight, hat: "#2a4b9c" },
  baltasar: { skin: "#7b4a2b", beard: "#1d140e", robe: "#1f7a58", cape: "#6b3fa0", trim: P.goldLight, hat: "#fbf7ee" },
};

/** Rey de pie, ~200 de alto, con base en (0,0). */
export function King({ kind, variant = "color", x = 0, y = 0, s = 1 }: { kind: KingKind; variant?: Variant; x?: number; y?: number; s?: number }) {
  const c = COLORS[kind];
  const line = variant === "line";
  const f = (color: string) => (line ? "#fff" : color);
  const st = line ? { stroke: "#222", strokeWidth: 2, strokeLinejoin: "round" as const } : {};
  const deco = line ? "#222" : c.trim;

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* capa */}
      <path d="M-46,0 L-30,-120 C-26,-136 26,-136 30,-120 L46,0 Z" fill={f(c.cape)} {...st} />
      {/* túnica */}
      <path d="M-34,0 L-20,-112 L20,-112 L34,0 Z" fill={f(c.robe)} {...st} />
      {/* adornos de la túnica */}
      {[-90, -66, -42, -18].map((yy, i) => (
        <g key={yy} fill={deco}>
          <circle cx={-10 + (i % 2) * 6} cy={yy} r="2.6" />
          <circle cx={8 - (i % 2) * 6} cy={yy + 10} r="2.6" />
        </g>
      ))}
      <path d="M-34,0 L34,0 L32,-10 L-32,-10 Z" fill={f(c.trim)} {...st} />
      {/* brazos y regalo */}
      <path d="M-22,-104 C-36,-80 -30,-66 -6,-70" fill="none" stroke={line ? "#222" : c.cape} strokeWidth={line ? 2 : 9} strokeLinecap="round" />
      <path d="M22,-104 C36,-80 30,-66 6,-70" fill="none" stroke={line ? "#222" : c.cape} strokeWidth={line ? 2 : 9} strokeLinecap="round" />
      <rect x="-13" y="-84" width="26" height="20" rx="3" fill={f(P.gold)} {...st} />
      <path d="M0,-84 L0,-64 M-13,-74 L13,-74" stroke={line ? "#222" : c.robe} strokeWidth="2" />
      {/* cabeza */}
      <circle cx="0" cy="-142" r="17" fill={f(c.skin)} {...st} />
      {kind === "melchor" && <path d="M-16,-140 C-18,-112 -6,-100 0,-98 C6,-100 18,-112 16,-140 C10,-130 -10,-130 -16,-140 Z" fill={f(c.beard)} {...st} />}
      {kind === "gaspar" && <path d="M-15,-138 C-14,-120 -6,-114 0,-112 C6,-114 14,-120 15,-138 C9,-132 -9,-132 -15,-138 Z" fill={f(c.beard)} {...st} />}
      {kind === "baltasar" && <path d="M-12,-134 C-10,-124 -4,-121 0,-121 C4,-121 10,-124 12,-134 C6,-130 -6,-130 -12,-134 Z" fill={f(c.beard)} {...st} />}
      {/* ojos */}
      <circle cx="-6" cy="-146" r="1.8" fill="#222" />
      <circle cx="6" cy="-146" r="1.8" fill="#222" />
      {/* corona / sombrero / turbante */}
      {kind === "melchor" && (
        <path d="M-18,-156 L-18,-178 L-9,-166 L0,-182 L9,-166 L18,-178 L18,-156 Z" fill={f(c.hat)} {...st} />
      )}
      {kind === "gaspar" && (
        <>
          <path d="M-17,-155 L-12,-192 C-6,-198 6,-198 12,-192 L17,-155 Z" fill={f(c.hat)} {...st} />
          <path d="M-17,-158 L17,-158" stroke={deco} strokeWidth="4" />
          <circle cx="0" cy="-196" r="4" fill={f(P.gold)} {...st} />
        </>
      )}
      {kind === "baltasar" && (
        <>
          <path d="M-20,-152 C-26,-176 -6,-188 0,-186 C6,-188 26,-176 20,-152 Z" fill={f(c.hat)} {...st} />
          <path d="M-18,-160 C-6,-168 6,-168 18,-160" fill="none" stroke={line ? "#222" : "#e7dcc6"} strokeWidth="2" />
          <circle cx="0" cy="-170" r="4.5" fill={f("#c23b5e")} {...st} />
        </>
      )}
    </g>
  );
}

/** Camello echado o de pie en línea o color, ~150 de largo, base en (0,0). */
export function Camel({ variant = "color", x = 0, y = 0, s = 1, flip = false }: { variant?: Variant; x?: number; y?: number; s?: number; flip?: boolean }) {
  const line = variant === "line";
  const fill = line ? "#fff" : "#c98d4b";
  const st = line ? { stroke: "#222", strokeWidth: 2, strokeLinejoin: "round" as const } : {};
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {[-50, -36, 22, 36].map((lx) => (
        <rect key={lx} x={lx} y="-44" width="9" height="44" rx="4" fill={fill} {...st} />
      ))}
      <path d="M-62,-40 C-66,-72 -40,-90 -22,-80 C-12,-104 12,-104 20,-80 C32,-78 40,-70 44,-58 L58,-96 C62,-108 78,-112 88,-104 L96,-98 C98,-92 92,-90 86,-92 L80,-90 L66,-54 C60,-38 50,-34 38,-34 L-50,-32 Z" fill={fill} {...st} />
      {/* manta */}
      <path d="M-30,-84 L22,-84 L28,-46 L-36,-46 Z" fill={line ? "#fff" : "#b8322c"} {...st} />
      <path d="M-34,-52 L26,-52" stroke={line ? "#222" : P.gold} strokeWidth="3" strokeDasharray="4 4" />
      <circle cx="84" cy="-100" r="2" fill="#222" />
    </g>
  );
}

/** Estrella de cuatro puntas. */
export function Sparkle({ x, y, r, fill = P.gold, stroke }: { x: number; y: number; r: number; fill?: string; stroke?: string }) {
  const k = r * 0.18;
  return (
    <path
      d={`M${x},${y - r} Q${x + k},${y - k} ${x + r},${y} Q${x + k},${y + k} ${x},${y + r} Q${x - k},${y + k} ${x - r},${y} Q${x - k},${y - k} ${x},${y - r} Z`}
      fill={fill}
      stroke={stroke}
      strokeWidth={stroke ? 2 : undefined}
    />
  );
}

/** Estrella de ocho puntas (dos cuadrados girados), motivo de los marcos. */
export function OctoStar({ x, y, r, fill, stroke, sw = 1.5 }: { x: number; y: number; r: number; fill: string; stroke?: string; sw?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={fill} stroke={stroke} strokeWidth={stroke ? sw : undefined}>
      <rect x={-r * 0.7} y={-r * 0.7} width={r * 1.4} height={r * 1.4} />
      <rect x={-r * 0.7} y={-r * 0.7} width={r * 1.4} height={r * 1.4} transform="rotate(45)" />
    </g>
  );
}
