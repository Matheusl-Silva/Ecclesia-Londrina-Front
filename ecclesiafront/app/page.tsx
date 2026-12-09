import Agenda from "@/app/_components/Agenda";
import ChurchCard from "@/app/_components/ChurchCard";
import ChurchFilters from "@/app/_components/ChurchFilters";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import * as ChurchApi from "@/services/church/api";
import { type ChurchList } from "@/services/church/types";
import { Suspense } from "react";

interface HomePageProps {
  searchParams: Promise<{
    search?: string;
    neighborhood?: string;
  }>;
}

const loadChurches = async (params: { name?: string; neighborhood?: string }): Promise<ChurchList | null> => {
  try {
    const response = await ChurchApi.searchChurches(params, { cache: "no-store" });
    if (!response.ok) return null;
    const data = await response.json();
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
};

const loadNeighborhoods = async (): Promise<string[]> => {
  try {
    const response = await ChurchApi.getAllNeighborhoods();
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const Index = async ({ searchParams }: HomePageProps) => {
  const { search, neighborhood } = await searchParams;
  const isFiltered = !!(search || neighborhood);

  const [churches, neighborhoods] = await Promise.all([
    loadChurches({ name: search || undefined, neighborhood: neighborhood || undefined }),
    loadNeighborhoods(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Header />

      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(254,214,91,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(13,28,47,0.45),transparent_60%)]"
        />
        <div className="relative mx-auto max-w-[1200px] px-4 pb-28 pt-10 sm:pb-32 sm:pt-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">Londrina · PR</p>
          <h1 className="mt-2 font-serif text-4xl font-medium leading-tight sm:text-5xl">Onde tem missa hoje?</h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            Horários de missa, confissão e adoração das paróquias de Londrina, informados pelas próprias
            paróquias.
          </p>
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-20 w-full max-w-[1200px] flex-1 px-4 pb-20 sm:-mt-24">
        <Agenda neighborhoods={neighborhoods} />

        <section id="paroquias" aria-labelledby="paroquias-titulo" className="mt-16 scroll-mt-20">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">Londrina · PR</p>
            <h2 id="paroquias-titulo" className="mt-1 font-serif text-4xl font-medium text-primary sm:text-5xl">
              Paróquias
            </h2>
            <p className="mt-2 text-muted-foreground">
              Busque pelo nome ou pelo bairro e toque em “Ver horários”.
            </p>
          </div>

          <div className="mb-8">
            <Suspense fallback={<div className="h-12 animate-pulse rounded-md bg-muted" />}>
              <ChurchFilters neighborhoodList={neighborhoods} />
            </Suspense>
          </div>

          {!churches ? (
            <div className="rounded-xl border border-border/60 bg-card px-6 py-14 text-center shadow-sm">
              <p className="text-lg text-foreground">Não foi possível carregar as paróquias agora.</p>
              <p className="mt-1 text-muted-foreground">Tente de novo em alguns instantes.</p>
            </div>
          ) : !churches.length ? (
            <div className="rounded-xl border border-border/60 bg-card px-6 py-14 text-center shadow-sm">
              <p className="text-lg text-foreground">
                {isFiltered ? "Nenhuma paróquia encontrada com essa busca." : "Nenhuma paróquia cadastrada ainda."}
              </p>
              {isFiltered && <p className="mt-1 text-muted-foreground">Confira a grafia ou escolha outro bairro.</p>}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {churches.map((church, i) => (
                <ChurchCard key={church.id} church={church} index={i} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
