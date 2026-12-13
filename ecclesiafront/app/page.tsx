import crucifixao from "@/assets/igreja/crucifixao.jpg";
import diptico from "@/assets/igreja/diptico.jpg";
import dores from "@/assets/igreja/dores.jpg";
import icone from "@/assets/igreja/icone.jpg";
import igrejaAltura from "@/assets/igreja/igreja-altura.jpg";
import igrejaLargura from "@/assets/igreja/igreja-largura.jpg";
import Agenda from "@/app/_components/Agenda";
import CapaHoje from "@/app/_components/CapaHoje";
import ChurchCard from "@/app/_components/ChurchCard";
import ChurchFilters from "@/app/_components/ChurchFilters";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import * as ChurchApi from "@/services/church/api";
import { type ChurchList } from "@/services/church/types";
import Image, { type StaticImageData } from "next/image";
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

interface Porta {
  href: string;
  nome: string;
  desc: string;
  img: StaticImageData;
  alt: string;
  foco: string;
}

const PORTAS: Porta[] = [
  {
    href: "#missas",
    nome: "Missas",
    desc: "Hoje, amanhã e no domingo",
    img: crucifixao,
    alt: "Pintura da Crucifixão, com Nossa Senhora e São João ao pé da cruz",
    foco: "50% 30%",
  },
  {
    href: "#confissoes",
    nome: "Confissões",
    desc: "Onde e quando atendem",
    img: dores,
    alt: "Pintura de Nossa Senhora das Dores, de mãos postas",
    foco: "50% 25%",
  },
  {
    href: "#adoracao",
    nome: "Adoração",
    desc: "Ao Santíssimo Sacramento",
    img: diptico,
    alt: "Díptico dourado com Nossa Senhora no trono, cercada de anjos",
    foco: "22% 50%",
  },
  {
    href: "#paroquias",
    nome: "Paróquias",
    desc: "Endereço, telefone e mapa",
    img: icone,
    alt: "Ícone dourado de Nossa Senhora com o Menino Jesus",
    foco: "50% 40%",
  },
];

const Index = async ({ searchParams }: HomePageProps) => {
  const { search, neighborhood } = await searchParams;
  const isFiltered = !!(search || neighborhood);

  const [churches, neighborhoods] = await Promise.all([
    loadChurches({ name: search || undefined, neighborhood: neighborhood || undefined }),
    loadNeighborhoods(),
  ]);

  return (
    <div className="publico flex min-h-screen flex-col bg-background">
      {/* Foto da igreja com o quadro "Missas de hoje", como a capa da Catedral de Norwich */}
      <section aria-labelledby="titulo-inicio" className="relative lg:min-h-[min(92vh,860px)] lg:overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[78svh] lg:inset-0 lg:h-auto">
          <Image
            src={igrejaAltura}
            alt="Interior de uma igreja pintada, com tapete vermelho até o altar, vitrais e imagens de santos"
            priority
            placeholder="blur"
            sizes="100vw"
            className="h-full w-full object-cover lg:hidden"
          />
          <Image
            src={igrejaLargura}
            alt=""
            priority
            placeholder="blur"
            sizes="100vw"
            className="hidden h-full w-full object-cover object-[center_40%] lg:block"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,10,10,.55)_0%,rgba(15,10,10,0)_22%,rgba(15,10,10,0)_45%,rgba(15,10,10,.78)_100%)]"
          />
        </div>

        <Header overPhoto />

        <div className="relative lg:mx-auto lg:grid lg:min-h-[min(92vh,860px)] lg:max-w-[1360px] lg:grid-cols-[minmax(0,1fr)_400px] lg:items-end lg:gap-10 lg:px-12 lg:pb-12 lg:pt-32">
          <CapaHoje />
        </div>
      </section>

      <main className="flex-1">
        {/* Quatro portas com arte sacra, como a página da Basílica de Santa Maria */}
        <section aria-labelledby="portas-titulo" className="mx-auto max-w-[1360px] px-5 pb-6 pt-14 lg:px-12">
          <h2 id="portas-titulo" className="text-[1.75rem] leading-tight lg:text-[2.2rem]">
            O que você procura?
          </h2>
          <p className="mt-1.5 text-muted-foreground">Horários de todas as paróquias da cidade, num lugar só.</p>

          <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {PORTAS.map((porta) => (
              <li key={porta.nome}>
                <a href={porta.href} className="group block">
                  <span className="block aspect-[3/4] overflow-hidden rounded bg-[#2a2320] shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]">
                    <Image
                      src={porta.img}
                      alt={porta.alt}
                      placeholder="blur"
                      sizes="(min-width: 1024px) 320px, 50vw"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      style={{ objectPosition: porta.foco }}
                    />
                  </span>
                  <span className="mt-3 block font-serif text-[1.2rem] leading-tight after:mt-2 after:block after:h-0.5 after:w-9 after:bg-gold after:transition-[width] after:duration-300 group-hover:after:w-16 lg:text-[1.35rem]">
                    {porta.nome}
                  </span>
                  <span className="mt-1.5 block text-[0.92rem] text-muted-foreground lg:text-[0.98rem]">{porta.desc}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[0.82rem] italic text-muted-foreground">
            Arte: Carlo Crivelli, A Crucifixão (c. 1487); oficina de Dieric Bouts, Nossa Senhora das Dores (c. 1490);
            díptico da Virgem e da Crucifixão (c. 1280); ícone cretense da Virgem com o Menino (c. 1500).
          </p>
        </section>

        <Agenda neighborhoods={neighborhoods} />

        <section id="paroquias" aria-labelledby="paroquias-titulo" className="scroll-mt-4">
          <div className="mx-auto max-w-[960px] px-5 pb-16 pt-12 lg:px-12">
            <h2 id="paroquias-titulo" className="text-[1.75rem] leading-tight lg:text-[2.2rem]">
              Paróquias
            </h2>
            <p className="mt-1.5 text-muted-foreground">Busque pelo nome ou pelo bairro e toque na paróquia.</p>

            <div className="mt-5">
              <Suspense fallback={<div className="h-12 rounded bg-muted" />}>
                <ChurchFilters neighborhoodList={neighborhoods} />
              </Suspense>
            </div>

            {!churches ? (
              <div className="py-8">
                <p>Não foi possível carregar as paróquias agora.</p>
                <p className="text-muted-foreground">Tente de novo em alguns instantes.</p>
              </div>
            ) : !churches.length ? (
              <div className="py-8">
                <p>{isFiltered ? "Nenhuma paróquia encontrada com essa busca." : "Nenhuma paróquia cadastrada ainda."}</p>
                {isFiltered && <p className="text-muted-foreground">Confira a grafia ou escolha outro bairro.</p>}
              </div>
            ) : (
              <ul className="mt-5">
                {churches.map((church) => (
                  <ChurchCard key={church.id} church={church} />
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
