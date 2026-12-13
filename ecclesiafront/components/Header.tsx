"use client";

import logo from "@/assets/logo.png";
import { useToken } from "@/lib/useToken";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface HeaderProps {
  /** Na página inicial o topo fica por cima da foto da igreja, em letra branca. */
  overPhoto?: boolean;
}

const Header = ({ overPhoto = false }: HeaderProps) => {
  const pathname = usePathname();
  const token = useToken();
  const account = token ? { href: "/painel", label: "Painel" } : { href: "/login", label: "Entrar" };

  const linkClass = cn(
    "inline-flex min-h-11 min-w-11 items-center justify-center text-base font-semibold underline-offset-[5px] hover:underline",
    overPhoto ? "text-white [text-shadow:0_1px_8px_rgba(0,0,0,.5)]" : "text-foreground hover:decoration-gold",
  );

  return (
    <header
      className={cn(
        "publico z-20",
        overPhoto ? "absolute inset-x-0 top-0 text-white" : "border-b border-border bg-background",
      )}
    >
      <div className="mx-auto flex h-[4.5rem] max-w-[1360px] items-center justify-between gap-4 px-5 lg:px-12">
        <Link href="/" className="flex min-h-11 items-center gap-2.5" aria-label="Ecclesia Londrina, início">
          <Image
            src={logo}
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 rounded-full bg-white p-0.5"
            priority
          />
          <span
            className={cn(
              "font-serif text-[1.25rem] leading-none tracking-[0.01em]",
              overPhoto ? "text-white [text-shadow:0_1px_8px_rgba(0,0,0,.45)]" : "text-foreground",
            )}
          >
            Ecclesia Londrina
          </span>
        </Link>

        <nav aria-label="Principal" className="flex items-center gap-6">
          <Link href="/#paroquias" className={cn(linkClass, "hidden sm:inline-flex")}>
            Paróquias
          </Link>
          <Link
            href={account.href}
            aria-current={pathname.startsWith(account.href) ? "page" : undefined}
            className={linkClass}
          >
            {account.label}
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
