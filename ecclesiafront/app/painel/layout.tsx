import type { Metadata } from "next";
import type { ReactNode } from "react";
import PainelShell from "./_components/PainelShell";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s | Ecclesia Londrina" },
  robots: { index: false, follow: false },
};

export default function PainelLayout({ children }: { children: ReactNode }) {
  return <PainelShell>{children}</PainelShell>;
}
