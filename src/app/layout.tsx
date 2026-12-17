import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cartita a los Reyes Magos 2027",
  description: "Recoge tu cartita gratis con folio y participa en la rifa gratuita de una consola de videojuegos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${sans.variable} ${mono.variable} h-full scroll-smooth antialiased`}>
      <body className="min-h-full flex flex-col bg-night text-white font-sans selection:bg-amber-300 selection:text-black">
        {children}
      </body>
    </html>
  );
}
