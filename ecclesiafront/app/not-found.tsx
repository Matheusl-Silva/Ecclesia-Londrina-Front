import Footer from "@/components/Footer";
import Header from "@/components/Header";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página não encontrada",
};

const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <p className="font-serif text-7xl font-medium text-gold">404</p>
        <h1 className="mt-4 font-serif text-4xl font-medium text-primary sm:text-5xl">Página não encontrada</h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-muted-foreground">
          O endereço pode ter mudado ou não existir mais.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Ver os horários de hoje
        </Link>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
