import type { Metadata, Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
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
  themeColor: "#1e40af",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body className={`${inter.variable} ${newsreader.variable} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
