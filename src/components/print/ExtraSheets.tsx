import { Camel, OctoStar, Sparkle } from "./Kings";
import { P } from "./palette";
import { Seal } from "./Seal";
import { Sheet } from "./Sheet";
import type { SealInfo } from "@/lib/seal";

/** Marcas de corte en las esquinas de un recuadro centrado (x, y en % de la hoja). */
function CropMarks({ x, y }: { x: number; y: number }) {
  const l = 3;
  const marks = [
    [x, y, -1, -1], [100 - x, y, 1, -1], [x, 100 - y, -1, 1], [100 - x, 100 - y, 1, 1],
  ];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
      {marks.map(([x, y, dx, dy]) => (
        <g key={`${x}-${y}`} stroke="#999" strokeWidth="0.15" vectorEffect="non-scaling-stroke">
          <line x1={x + dx * 1} y1={y} x2={x + dx * (1 + l)} y2={y} />
          <line x1={x} y1={y + dy * 1} x2={x} y2={y + dy * (1 + l)} />
        </g>
      ))}
    </svg>
  );
}

/**
 * Medidas del sobre y del certificado, en pulgadas. El frente del sobre mide 6.4 × 4.5 in
 * (16.3 × 11.4 cm, C6) y el certificado 0.2 in (5 mm) menos por lado para que entre sin forzarlo.
 */
export const ENVELOPE_IN = { w: 6.4, h: 4.5 };
export const CERT_IN = { w: ENVELOPE_IN.w - 0.2, h: ENVELOPE_IN.h - 0.2 };

/** El certificado en sí, sin la hoja: se usa en la impresión y en la vista previa del wizard. */
export function CertificateCard({ childName, year, fill = false, seal }: { childName: string; year: number; fill?: boolean; seal?: SealInfo | null }) {
  const VH = Math.round((1100 * CERT_IN.h) / CERT_IN.w); // alto del viewBox con el mismo aspecto
  return (
    <div
      className={`relative overflow-hidden bg-white text-[#1b1f3a] ${fill ? "h-full w-full" : "w-full"}`}
      style={{ containerType: "inline-size", aspectRatio: fill ? undefined : `${CERT_IN.w} / ${CERT_IN.h}` }}
    >
      <svg viewBox={`0 0 1100 ${VH}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <pattern id="cert-tile" width="50" height="50" patternUnits="userSpaceOnUse">
            <rect width="50" height="50" fill="#fdf3d8" />
            <path d="M25,0 L50,25 L25,50 L0,25 Z" fill="none" stroke={P.gold} strokeWidth="2" />
            <OctoStar x={25} y={25} r={8} fill={P.gold} />
            <circle cx="25" cy="25" r="3" fill={P.blue} />
            <circle cx="0" cy="0" r="4" fill={P.blueLight} />
            <circle cx="50" cy="0" r="4" fill={P.blueLight} />
            <circle cx="0" cy="50" r="4" fill={P.blueLight} />
            <circle cx="50" cy="50" r="4" fill={P.blueLight} />
          </pattern>
        </defs>
        <path d={`M0,0 H1100 V${VH} H0 Z M66,66 H1034 V${VH - 66} H66 Z`} fill="url(#cert-tile)" fillRule="evenodd" />
        <rect x="3" y="3" width="1094" height={VH - 6} fill="none" stroke={P.gold} strokeWidth="6" />
        <rect x="66" y="66" width="968" height={VH - 132} fill="none" stroke={P.gold} strokeWidth="5" />
        <rect x="78" y="78" width="944" height={VH - 156} fill="none" stroke={P.blue} strokeWidth="1.5" />
        {[[33, 33], [1067, 33], [33, VH - 33], [1067, VH - 33]].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="28" fill={P.blue} stroke={P.gold} strokeWidth="4" />
            <Sparkle x={x} y={y} r={17} fill={P.goldLight} />
          </g>
        ))}
        <Sparkle x={150} y={150} r={24} fill={P.gold} />
        {!seal && <Sparkle x={950} y={150} r={24} fill={P.gold} />}
        <Sparkle x={130} y={VH - 130} r={13} fill={P.goldLight} />
        <Sparkle x={970} y={VH - 130} r={13} fill={P.goldLight} />
      </svg>
      <div className="absolute inset-x-[10%] top-[11%] bottom-[12%] flex flex-col items-center justify-center text-center" style={{ color: P.blue }}>
        <p style={{ fontFamily: "var(--font-title)", fontSize: "1.6cqw", letterSpacing: "0.35em" }}>CERTIFICADO OFICIAL</p>
        <p style={{ fontFamily: "var(--font-script)", fontSize: "7.6cqw", lineHeight: 1.05 }}>Buen Comportamiento</p>
        <p className="mt-[1cqw]" style={{ fontFamily: "var(--font-hand)", fontSize: "2.1cqw", color: P.ink }}>
          Los Reyes Magos de Oriente certifican que
        </p>
        <p style={{ fontFamily: "var(--font-script)", fontSize: "6.4cqw", lineHeight: 1.12 }}>{childName}</p>
        <p style={{ fontFamily: "var(--font-hand)", fontSize: "2.1cqw", color: P.ink }}>forma parte de su lista de niños buenos del</p>
        <p style={{ fontFamily: "var(--font-title)", fontSize: "3.1cqw", fontWeight: 700 }}>{year}</p>
        <div className="mt-[1.2cqw] flex w-full justify-around" style={{ fontFamily: "var(--font-script)", fontSize: "3cqw" }}>
          {["Melchor", "Gaspar", "Baltasar"].map((n) => (
            <div key={n} className="flex flex-col items-center">
              <span>{n}</span>
              <span className="border-t px-[3cqw] pt-[0.3cqw]" style={{ borderColor: P.gold, fontFamily: "var(--font-title)", fontSize: "1cqw", letterSpacing: "0.2em" }}>
                S. M. {n.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>
      {seal && <Seal code={seal.code} year={seal.year} size={14} style={{ left: "80%", top: "9%" }} />}
    </div>
  );
}

/** Certificado oficial de Buen Comportamiento (SPECS 7.5c-4), del tamaño del sobre, centrado con marcas de corte. */
export function CertificateSheet({ childName, year, seal }: { childName: string; year: number; seal?: SealInfo | null }) {
  const left = ((11 - CERT_IN.w) / 2 / 11) * 100;
  const top = ((8.5 - CERT_IN.h) / 2 / 8.5) * 100;
  return (
    <Sheet landscape label="Certificado de buen comportamiento">
      {/* Se corta por el borde exterior del certificado. */}
      <CropMarks x={left} y={top} />
      <div className="absolute" style={{ left: `${left}%`, top: `${top}%`, width: `${100 - 2 * left}%`, height: `${100 - 2 * top}%` }}>
        <CertificateCard childName={childName} year={year} fill seal={seal} />
      </div>
      <p className="absolute inset-x-0 bottom-[6%] text-center text-[1.1cqw] text-neutral-500">
        Recorta por las marcas: {(CERT_IN.w * 2.54).toFixed(1)} × {(CERT_IN.h * 2.54).toFixed(1)} cm, entra en el sobre de {(ENVELOPE_IN.w * 2.54).toFixed(1)} × {(ENVELOPE_IN.h * 2.54).toFixed(1)} cm
      </p>
    </Sheet>
  );
}

/**
 * Sobre personalizado como plantilla para recortar y doblar (SPECS 7.5c-5).
 * El frente queda al centro; las solapas se doblan hacia atrás y se pegan.
 */
export function EnvelopeSheet({ fullName, year }: { fullName: string; year: number }) {
  const W = ENVELOPE_IN.w * 100, H = ENVELOPE_IN.h * 100; // 1 unidad = 0.01 in
  const X = (850 - W) / 2, Y = 300;
  const perforations = Array.from({ length: 9 }, (_, i) => i);
  return (
    <Sheet label="Sobre personalizado">
      <svg viewBox="0 0 850 1100" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <pattern id="env-tile" width="30" height="30" patternUnits="userSpaceOnUse">
            <rect width="30" height="30" fill="#2b3a8a" />
            <OctoStar x={15} y={15} r={5} fill="none" stroke={P.gold} sw={1} />
          </pattern>
        </defs>
        {/* solapas: arriba, abajo, izquierda, derecha */}
        <path d={`M${X},${Y} L${X + 40},${Y - 200} Q${X + W / 2},${Y - 250} ${X + W - 40},${Y - 200} L${X + W},${Y} Z`} fill="url(#env-tile)" />
        <path d={`M${X},${Y + H} L${X + 30},${Y + H + 250} L${X + W - 30},${Y + H + 250} L${X + W},${Y + H} Z`} fill="url(#env-tile)" />
        <path d={`M${X},${Y} L${X - 85},${Y + 40} L${X - 85},${Y + H - 40} L${X},${Y + H} Z`} fill="url(#env-tile)" />
        <path d={`M${X + W},${Y} L${X + W + 85},${Y + 40} L${X + W + 85},${Y + H - 40} L${X + W},${Y + H} Z`} fill="url(#env-tile)" />
        {/* línea de corte */}
        <path
          d={`M${X},${Y} L${X + 40},${Y - 200} Q${X + W / 2},${Y - 250} ${X + W - 40},${Y - 200} L${X + W},${Y} L${X + W + 85},${Y + 40} L${X + W + 85},${Y + H - 40} L${X + W},${Y + H} L${X + W - 30},${Y + H + 250} L${X + 30},${Y + H + 250} L${X},${Y + H} L${X - 85},${Y + H - 40} L${X - 85},${Y + 40} Z`}
          fill="none" stroke="#888" strokeWidth="1.5" strokeDasharray="8 6"
        />
        {/* frente */}
        <rect x={X} y={Y} width={W} height={H} fill={P.blue} />
        <rect x={X} y={Y} width={W} height={H} fill="none" stroke="#aaa" strokeWidth="1" strokeDasharray="2 4" />
        {/* matasellos */}
        <g transform={`translate(${X + 150} ${Y + 95})`} fill="none" stroke={P.goldLight} opacity="0.9">
          <ellipse rx="92" ry="54" strokeWidth="3" />
          <ellipse rx="78" ry="42" strokeWidth="1.2" />
          <text y="-14" textAnchor="middle" fill={P.goldLight} stroke="none" fontFamily="var(--font-title)" fontSize="13" letterSpacing="2">CORREO REAL</text>
          <text y="8" textAnchor="middle" fill={P.goldLight} stroke="none" fontFamily="var(--font-title)" fontSize="22" fontWeight="700">{year + 1}</text>
          <text y="28" textAnchor="middle" fill={P.goldLight} stroke="none" fontFamily="var(--font-title)" fontSize="11" letterSpacing="2">DE ORIENTE</text>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M100,${-30 + i * 18} q20,-8 40,0 t40,0 t40,0`} strokeWidth="2" />
          ))}
        </g>
        {/* timbre */}
        <g transform={`translate(${X + W - 140} ${Y + 32})`}>
          <rect width="100" height="122" fill="#fff6dc" />
          {perforations.map((i) => (
            <g key={i} fill={P.blue}>
              <circle cx={i * 12.5} cy="0" r="4" />
              <circle cx={i * 12.5} cy="122" r="4" />
              <circle cx="0" cy={i * 15.25} r="4" />
              <circle cx="100" cy={i * 15.25} r="4" />
            </g>
          ))}
          <rect x="10" y="10" width="80" height="102" fill="#f4c56b" />
          <Sparkle x={70} y={28} r={9} fill="#fff" />
          <Camel x={46} y={100} s={0.42} />
          <text x="50" y="108" textAnchor="middle" fontFamily="var(--font-title)" fontSize="9" fill={P.blue}>ORIENTE</text>
        </g>
      </svg>
      <div
        className="absolute flex items-center justify-center text-center text-white"
        style={{ left: `${(X / 850) * 100}%`, width: `${(W / 850) * 100}%`, top: `${((Y + 150) / 1100) * 100}%`, height: `${(260 / 1100) * 100}%`, fontFamily: "var(--font-script)", fontSize: fullName.length > 24 ? "6.2cqw" : "7.4cqw", lineHeight: 1.05 }}
      >
        {fullName}
      </div>
      <p className="absolute inset-x-0 bottom-[2.5%] text-center text-[1.3cqw] text-neutral-500">
        Recorta por la línea punteada · dobla las solapas hacia atrás · pega la solapa de abajo y las laterales
      </p>
    </Sheet>
  );
}
