import type { Metadata } from "next";
import { Suspense } from "react";
import PainelHome from "./_components/PainelHome";

export const metadata: Metadata = {
  title: "Painel",
};

export default function PainelPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-[4px] bg-muted" />}>
      <PainelHome />
    </Suspense>
  );
}
