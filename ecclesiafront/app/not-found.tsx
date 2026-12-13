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
      <main className="publico flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="text-[2.3rem] leading-tight">Página não encontrada</h1>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">
          O endereço pode ter mudado ou não existir mais.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded bg-rubric px-6 font-semibold text-white hover:bg-[#741219]"
        >
          Ver os horários de hoje
        </Link>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
