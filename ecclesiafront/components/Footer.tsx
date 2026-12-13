import Link from "next/link";

const Footer = () => {
  return (
    <footer className="publico mt-auto bg-[#1c1a1a] px-5 py-8 text-[0.95rem] text-[#d9d3cc] lg:px-12">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-x-7 gap-y-3">
        <p>
          Ecclesia Londrina. Horários informados pelas paróquias. Em feriados e datas especiais, confirme com a
          secretaria.
        </p>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6">
          <Link href="/privacidade" className="inline-flex min-h-11 items-center text-white underline-offset-4 hover:underline">
            Privacidade
          </Link>
          <Link href="/login" className="inline-flex min-h-11 items-center text-white underline-offset-4 hover:underline">
            Acesso das paróquias
          </Link>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
