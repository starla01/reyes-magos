import Link from "next/link";

export function SiteNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-night/70 backdrop-blur-md">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 font-mono text-xs uppercase tracking-[0.2em]">
        <Link href="/" className="flex items-center gap-2 text-white">
          <span className="text-amber-300">✦</span> <span className="hidden sm:inline">Reyes Magos</span> 2027
        </Link>
        <div className="flex items-center gap-6 text-white/60">
          <Link href="/#como-funciona" className="hidden hover:text-white sm:inline">Cómo funciona</Link>
          <Link href="/bases" className="hover:text-white">Bases</Link>
          <Link href="/#registro" className="rounded-md border border-line px-3 py-1.5 text-white hover:border-white/40">
            Registro
          </Link>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 font-mono text-xs text-white/40 sm:flex-row sm:justify-between">
        <span>Bazar de Juguetes · Día de Reyes 2027</span>
        <span>Rifa gratuita · sin compra necesaria</span>
      </div>
    </footer>
  );
}
