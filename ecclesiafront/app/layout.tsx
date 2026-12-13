import type { Metadata, Viewport } from "next";
import { Libre_Caslon_Text, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

// Texto: Source Sans 3, de leitura fácil no celular. Títulos: Libre Caslon, letra clássica de livro.
const sans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const caslon = Libre_Caslon_Text({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "Ecclesia Londrina | Horários de missa, confissão e adoração",
    template: "%s | Ecclesia Londrina",
  },
  description:
    "Horários de missa, confissão e adoração das paróquias católicas de Londrina. Veja onde tem missa hoje, perto de você.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body className={`${sans.variable} ${caslon.variable} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
