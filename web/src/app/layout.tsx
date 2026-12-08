import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter_Tight } from "next/font/google";

import "./globals.css";

// Inter Tight es la tipografía de la identidad de Credicorp (grupocredicorp.com); la mono solo se usa para código y JSON
const sans = Inter_Tight({ variable: "--font-sans", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const mono = IBM_Plex_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "Asistente de tarjetas | Credicorp",
  description: "Demo del asistente de tarjetas de crédito: respuestas con fuentes, consultas al banco, aprobación humana y guardrails.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
