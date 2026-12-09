import Footer from "@/components/Footer";
import Header from "@/components/Header";
import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesso das secretarias paroquiais e da coordenação ao painel do Ecclesia Londrina.",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex flex-1 items-start justify-center px-4 py-12 sm:items-center">
        <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-muted" />}>
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
