import logo from "@/assets/logo.png";
import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  return (
    <footer className="mt-auto border-t border-primary/10 bg-accent px-4 py-10">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-4 text-center">
        <div className="flex items-center gap-2.5">
          <Image src={logo} alt="" width={32} height={32} className="h-8 w-8 rounded-full" />
          <span className="font-serif text-xl font-semibold text-primary">Ecclesia Londrina</span>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Horários informados pelas paróquias. Confirme em datas especiais.
        </p>
        <nav aria-label="Rodapé" className="flex flex-wrap justify-center gap-x-2">
          <Link
            href="/privacidade"
            className="inline-flex h-11 items-center px-3 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Privacidade
          </Link>
          <Link
            href="/login"
            className="inline-flex h-11 items-center px-3 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Acesso das paróquias
          </Link>
        </nav>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Ecclesia Londrina</p>
      </div>
    </footer>
  );
};

export default Footer;
