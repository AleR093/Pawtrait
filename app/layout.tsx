import "./globals.css";
import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import ConsentScripts from "@/components/ConsentScripts";
import CookieBanner from "@/components/CookieBanner";

const body = Inter({ subsets: ["latin"], variable: "--body" });
const head = Outfit({ subsets: ["latin"], variable: "--head" });

const THEME_INIT = `try{document.documentElement.dataset.theme=localStorage.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')}catch(e){}`;

export const metadata: Metadata = {
  title: "Pawtrait — Convierte a tu mascota en arte",
  description: "Vista previa gratis de retratos de mascotas con IA. Pide tu cuadro por WhatsApp.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${body.variable} ${head.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body>
        {children}
        <CookieBanner />
        <ConsentScripts />
      </body>
    </html>
  );
}
