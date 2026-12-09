"use client";

import logo from "@/assets/logo.png";
import Image from "next/image";
import { useToken } from "@/lib/useToken";
import { cn } from "@/lib/utils";
import { LayoutDashboard, LogIn, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const Header = () => {
  const pathname = usePathname();
  const token = useToken();
  const [isOpen, setIsOpen] = useState(false);

  const account = token
    ? { href: "/painel", label: "Painel", Icon: LayoutDashboard }
    : { href: "/login", label: "Entrar", Icon: LogIn };

  const links = [
    { href: "/", label: "Início", active: pathname === "/" },
    { href: "/#paroquias", label: "Paróquias", active: false },
  ];

  const close = () => setIsOpen(false);

  // Fecha o menu do celular com Esc, ao trocar de página e ao pular para uma âncora.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setIsOpen(false);
    const onHash = () => setIsOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHash);
    };
  }, [isOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-card/95 text-foreground backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4">
        <Link href="/" className="flex min-h-11 items-center gap-2.5" onClick={close}>
          <Image src={logo} alt="" width={36} height={36} className="h-9 w-9 rounded-full" />
          <span className="font-serif text-xl font-semibold leading-none text-primary sm:text-2xl">
            Ecclesia <span className="font-normal text-foreground/80">Londrina</span>
          </span>
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.active ? "page" : undefined}
              className={cn(
                "inline-flex h-11 items-center rounded-md px-4 text-sm font-medium transition-colors hover:bg-accent hover:text-primary",
                link.active ? "text-primary" : "text-muted-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href={account.href}
            className="ml-2 inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <account.Icon className="h-4 w-4" aria-hidden />
            {account.label}
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-primary hover:bg-accent md:hidden"
          aria-expanded={isOpen}
          aria-controls="menu-celular"
          aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {isOpen && (
        <nav
          id="menu-celular"
          aria-label="Principal"
          className="animate-fade-in border-t border-border/60 bg-card px-4 pb-4 pt-2 md:hidden"
        >
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={close}
                  aria-current={link.active ? "page" : undefined}
                  className="flex h-12 items-center rounded-md px-3 text-base font-medium text-foreground hover:bg-accent"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={account.href}
            onClick={close}
            className="mt-2 flex h-12 items-center justify-center gap-2 rounded-md bg-primary text-base font-semibold text-primary-foreground"
          >
            <account.Icon className="h-5 w-5" aria-hidden />
            {account.label}
          </Link>
        </nav>
      )}
    </header>
  );
};

export default Header;
