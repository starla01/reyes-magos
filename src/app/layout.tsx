import type { Metadata } from "next";
import { Fredoka, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cartita a los Reyes Magos",
  description: "Recoge tu cartita gratis con folio y participa en la rifa de una consola.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${fredoka.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-indigo-950 text-slate-50 font-sans">{children}</body>
    </html>
  );
}
