import { Parallax } from "./Parallax";

// Generador determinista (mismas estrellas en servidor y cliente, sin parpadeo de hidratación).
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function Stars({ count, seed, maxR, twinkle }: { count: number; seed: number; maxR: number; twinkle?: boolean }) {
  const r = rng(seed);
  const stars = Array.from({ length: count }, () => ({ x: r() * 100, y: r() * 100, r: 0.3 + r() * maxR, d: r() * 4 }));
  return (
    <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden>
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r / 10}
          fill="white"
          className={twinkle ? "twinkle" : undefined}
          style={twinkle ? { animationDelay: `${s.d}s` } : undefined}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

/** Estrella de Oriente: núcleo dorado con cuatro destellos finos. */
function EastStar() {
  return (
    <svg viewBox="-100 -100 200 200" className="glow h-28 w-28 md:h-56 md:w-56" aria-hidden>
      <defs>
        <radialGradient id="halo">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.9" />
          <stop offset="35%" stopColor="#fbbf24" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="100" fill="url(#halo)" />
      <path d="M0,-95 L3,-3 L95,0 L3,3 L0,95 L-3,3 L-95,0 L-3,-3 Z" fill="#fef3c7" />
      <path d="M0,-40 L1.5,-1.5 L40,0 L1.5,1.5 L0,40 L-1.5,1.5 L-40,0 L-1.5,-1.5 Z" fill="#fff" transform="rotate(45)" opacity="0.7" />
      <circle r="5" fill="#fff" />
    </svg>
  );
}

/** Dunas en capas con viajeros a lo lejos; todo dibujado para este proyecto. */
function Dunes() {
  return (
    <>
      <svg className="parallax-layer absolute bottom-0 left-0 h-full w-full" style={{ ["--depth" as string]: -0.08 }} viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden>
        <path d="M0,220 C240,150 420,170 640,200 C860,230 1080,140 1440,180 L1440,320 L0,320 Z" fill="#141827" />
        <path d="M0,220 C240,150 420,170 640,200 C860,230 1080,140 1440,180" fill="none" stroke="#fcd34d" strokeOpacity="0.18" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg className="parallax-layer absolute bottom-0 left-0 h-full w-full" style={{ ["--depth" as string]: -0.04 }} viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden>
        <path d="M0,260 C300,200 520,250 760,240 C1000,230 1200,190 1440,230 L1440,320 L0,320 Z" fill="#0b0d16" />
        <path d="M0,260 C300,200 520,250 760,240 C1000,230 1200,190 1440,230" fill="none" stroke="#fcd34d" strokeOpacity="0.12" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {/* Caravana: tres siluetas simples sobre la cresta */}
        <g fill="#0b0d16" transform="translate(1010 182) scale(0.55)">
          {[0, 70, 140].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d="M0,40 q10,-30 25,-20 q8,-22 22,-6 q10,-4 14,6 l6,-10 l6,2 l-6,18 q-4,8 -10,6 l0,30 l-5,0 l0,-26 l-24,0 l0,26 l-5,0 l0,-26 q-10,0 -18,0 z" />
              <path d="M28,8 l4,-14 l4,14 z" />
            </g>
          ))}
        </g>
      </svg>
      <svg className="absolute bottom-0 left-0 h-1/3 w-full" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden>
        <path d="M0,80 C360,40 720,90 1080,60 C1260,45 1360,60 1440,70 L1440,120 L0,120 Z" fill="#05060a" />
      </svg>
    </>
  );
}

/** Cielo nocturno con parallax (SPECS 7.1). */
export function Sky({ children }: { children: React.ReactNode }) {
  return (
    <Parallax className="relative isolate min-h-[100svh] overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#141a33_0%,#05060a_60%)]" />
      <div className="parallax-layer absolute inset-0 -z-10 opacity-50" style={{ ["--depth" as string]: 0.5 }}>
        <Stars count={140} seed={7} maxR={1} />
      </div>
      <div className="parallax-layer absolute inset-0 -z-10 opacity-80" style={{ ["--depth" as string]: 0.3 }}>
        <Stars count={60} seed={21} maxR={1.6} twinkle />
      </div>
      <div className="parallax-layer absolute inset-x-0 top-[6%] -z-10 flex justify-end pr-[4%] opacity-70 md:top-[12%] md:pr-[14%] md:opacity-100" style={{ ["--depth" as string]: 0.2 }}>
        <EastStar />
      </div>
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[28%] md:h-[40%]">
        <Dunes />
      </div>
      {children}
    </Parallax>
  );
}
