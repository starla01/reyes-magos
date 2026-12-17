import { Camel, King, OctoStar, Sparkle } from "./Kings";
import { P } from "./palette";
import { Sheet } from "./Sheet";

/** Hoja de respuesta con renglones y dibujo para colorear (SPECS 7.5c-2). */
export function ReplySheet() {
  return (
    <Sheet label="Hoja de respuesta">
      <svg viewBox="0 0 850 1100" className="absolute inset-0 h-full w-full" aria-hidden>
        <text x="425" y="150" textAnchor="middle" fontFamily="var(--font-script)" fontSize="58" fill={P.ink} transform="rotate(-4 425 150)">
          Nos encantará recibir tu respuesta
        </text>
        {Array.from({ length: 15 }, (_, i) => (
          <line key={i} x1="90" x2="760" y1={240 + i * 40} y2={240 + i * 40} stroke="#c9ccd8" strokeWidth="1.5" />
        ))}
        <text x="430" y="880" fontFamily="var(--font-script)" fontSize="34" fill={P.ink}>Firmado:</text>
        <line x1="545" x2="760" y1="882" y2="882" stroke="#9aa0b4" strokeWidth="1.5" />
        <path d="M60,1060 C240,1030 420,1050 600,1040 C700,1034 760,1040 790,1046" fill="none" stroke="#222" strokeWidth="2" />
        <King kind="melchor" variant="line" x={150} y={1050} s={0.7} />
        <Camel variant="line" x={330} y={1046} s={0.75} />
        <King kind="baltasar" variant="line" x={560} y={1046} s={0.7} />
        <King kind="gaspar" variant="line" x={690} y={1046} s={0.66} />
        {[[90, 930], [250, 960], [480, 925], [760, 950], [620, 900]].map(([x, y]) => (
          <Sparkle key={`${x}-${y}`} x={x} y={y} r={10} fill="#fff" stroke="#222" />
        ))}
      </svg>
    </Sheet>
  );
}

/** Hoja para colorear (SPECS 7.5c-3). Horizontal. */
export function ColoringSheet() {
  return (
    <Sheet landscape label="Hoja para colorear">
      <svg viewBox="0 0 1100 850" className="absolute inset-0 h-full w-full" aria-hidden>
        <text x="550" y="200" textAnchor="middle" fontFamily="var(--font-round)" fontWeight="700" fontSize="96" fill="#fff" stroke="#222" strokeWidth="3" strokeLinejoin="round">
          ¡Feliz Día de Reyes!
        </text>
        {[[90, 80, 22], [230, 300, 14], [980, 90, 20], [880, 290, 16], [520, 300, 12], [60, 380, 16], [1030, 400, 14], [380, 60, 12], [700, 60, 14]].map(([x, y, r]) => (
          <Sparkle key={`${x}-${y}`} x={x} y={y} r={r} fill="#fff" stroke="#222" />
        ))}
        {[[160, 250], [320, 360], [760, 340], [960, 220], [640, 250]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill="#fff" stroke="#222" strokeWidth="2" />
        ))}
        <path d="M30,560 C200,500 380,540 560,520 C760,498 900,540 1070,515" fill="none" stroke="#222" strokeWidth="2" />
        <path d="M30,790 C260,760 520,780 760,770 C900,764 1000,772 1070,780" fill="none" stroke="#222" strokeWidth="2.5" />
        <King kind="melchor" variant="line" x={190} y={784} s={1.75} />
        <Camel variant="line" x={500} y={780} s={1.9} />
        <King kind="gaspar" variant="line" x={790} y={782} s={1.7} />
        <King kind="baltasar" variant="line" x={960} y={784} s={1.75} />
        <rect x="300" y="724" width="70" height="56" rx="6" fill="#fff" stroke="#222" strokeWidth="2" />
        <path d="M335,724 V780 M300,750 H370" stroke="#222" strokeWidth="2" />
      </svg>
    </Sheet>
  );
}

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

/** Certificado oficial de Buen Comportamiento (SPECS 7.5c-4). Horizontal, al 75% de la hoja. */
export function CertificateSheet({ childName, year }: { childName: string; year: number }) {
  return (
    <Sheet landscape label="Certificado de buen comportamiento">
      {/* Certificado al 75% de la hoja (8.25 × 6.4 in), centrado, con marcas de corte. */}
      {/* Se corta por el borde dorado exterior: 12.5% de margen + el borde de 30/1100 y 30/850 del certificado */}
      <CropMarks x={12.5 + (75 * 30) / 1100} y={12.5 + (75 * 30) / 850} />
      <div className="absolute left-1/2 top-1/2 aspect-[11/8.5] w-3/4 -translate-x-1/2 -translate-y-1/2" style={{ containerType: "inline-size" }}>
        <svg viewBox="0 0 1100 850" className="absolute inset-0 h-full w-full" aria-hidden>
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
          <path d="M30,30 H1070 V820 H30 Z M110,110 H990 V740 H110 Z" fill="url(#cert-tile)" fillRule="evenodd" />
          <rect x="30" y="30" width="1040" height="790" fill="none" stroke={P.gold} strokeWidth="5" />
          <rect x="110" y="110" width="880" height="630" fill="none" stroke={P.gold} strokeWidth="5" />
          <rect x="122" y="122" width="856" height="606" fill="none" stroke={P.blue} strokeWidth="1.5" />
          {[[70, 70], [1030, 70], [70, 780], [1030, 780]].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r="34" fill={P.blue} stroke={P.gold} strokeWidth="4" />
              <Sparkle x={x} y={y} r={20} fill={P.goldLight} />
            </g>
          ))}
          <Sparkle x={190} y={180} r={24} fill={P.gold} />
          <Sparkle x={910} y={180} r={24} fill={P.gold} />
          <Sparkle x={160} y={680} r={14} fill={P.goldLight} />
          <Sparkle x={940} y={680} r={14} fill={P.goldLight} />
        </svg>
        <div className="absolute inset-x-[12%] top-[15%] bottom-[15%] flex flex-col items-center justify-center text-center" style={{ color: P.blue }}>
          <p style={{ fontFamily: "var(--font-title)", fontSize: "1.7cqw", letterSpacing: "0.35em" }}>CERTIFICADO OFICIAL</p>
          <p style={{ fontFamily: "var(--font-script)", fontSize: "8.2cqw", lineHeight: 1.05 }}>Buen Comportamiento</p>
          <p className="mt-[1.4cqw]" style={{ fontFamily: "var(--font-hand)", fontSize: "2.1cqw", color: P.ink }}>
            Los Reyes Magos de Oriente certifican que
          </p>
          <p style={{ fontFamily: "var(--font-script)", fontSize: "7cqw", lineHeight: 1.15 }}>{childName}</p>
          <p style={{ fontFamily: "var(--font-hand)", fontSize: "2.1cqw", color: P.ink }}>forma parte de su lista de niños buenos del</p>
          <p style={{ fontFamily: "var(--font-title)", fontSize: "3.4cqw", fontWeight: 700 }}>{year}</p>
          <div className="mt-[1.8cqw] flex w-full justify-around" style={{ fontFamily: "var(--font-script)", fontSize: "3.2cqw" }}>
            {["Melchor", "Gaspar", "Baltasar"].map((n) => (
              <div key={n} className="flex flex-col items-center">
                <span>{n}</span>
                <span className="border-t px-[3cqw] pt-[0.3cqw]" style={{ borderColor: P.gold, fontFamily: "var(--font-title)", fontSize: "0.9cqw", letterSpacing: "0.2em" }}>
                  S. M. {n.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}

/**
 * Sobre personalizado como plantilla para recortar y doblar (SPECS 7.5c-5).
 * El frente queda al centro; las solapas se doblan hacia atrás y se pegan.
 */
export function EnvelopeSheet({ fullName, year }: { fullName: string; year: number }) {
  // Frente 640×450 (≈ 16.3 × 11.4 cm, tamaño C6) centrado en la hoja.
  const X = 105, Y = 300, W = 640, H = 450;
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
