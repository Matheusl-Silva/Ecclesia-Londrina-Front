"use client";

import logo from "@/assets/logo.png";
import Image from "next/image";
import { clearToken, type CurrentUser } from "@/lib/auth";
import { useToken } from "@/lib/useToken";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { ApiError, callApi } from "@/services/restClient";
import * as UserApi from "@/services/user/api";
import { CalendarClock, ExternalLink, LogOut, CirclePlus, UserPlus } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

interface PainelContextValue {
  user: CurrentUser;
  isAdmin: boolean;
  /** Trata erro de chamada: sessão vencida vai para o login; o resto vira aviso. */
  reportError: (error: unknown, title?: string) => void;
}

const PainelContext = createContext<PainelContextValue | null>(null);

export function usePainel() {
  const value = useContext(PainelContext);
  if (!value) throw new Error("usePainel fora do painel");
  return value;
}

type MeState = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; user: CurrentUser };

const ADMIN_LINKS = [
  { href: "/painel", label: "Horários e dados", short: "Horários", Icon: CalendarClock },
  { href: "/painel/paroquias/nova", label: "Nova paróquia", short: "Nova paróquia", Icon: CirclePlus },
  { href: "/painel/usuarios/novo", label: "Novo usuário", short: "Novo usuário", Icon: UserPlus },
];

export default function PainelShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const token = useToken();
  const [me, setMe] = useState<MeState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const leavingRef = useRef(false);

  const expireSession = useCallback(() => {
    clearToken();
    router.replace("/login?expirou=1");
  }, [router]);

  useEffect(() => {
    if (token === undefined) return;
    if (!token) {
      if (!leavingRef.current) router.replace("/login");
      return;
    }
    let active = true;
    callApi<CurrentUser>(() => UserApi.getMe())
      .then((user) => {
        if (active) setMe({ status: "ready", user });
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          expireSession();
          return;
        }
        setMe({ status: "error", message: error instanceof Error ? error.message : "Erro ao abrir o painel." });
      });
    return () => {
      active = false;
    };
  }, [token, attempt, router, expireSession]);

  const reportError = useCallback(
    (error: unknown, title = "Não deu certo") => {
      if (error instanceof ApiError && error.status === 401) {
        expireSession();
        return;
      }
      toast({
        variant: "destructive",
        title,
        description: error instanceof Error && error.message ? error.message : "Tente de novo.",
      });
    },
    [expireSession],
  );

  const logout = () => {
    leavingRef.current = true;
    clearToken();
    toast({ title: "Você saiu do painel." });
    router.replace("/");
  };

  if (me.status !== "ready") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
        {me.status === "error" ? (
          <>
            <p className="text-lg text-foreground">{me.message}</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMe({ status: "loading" });
                  setAttempt((n) => n + 1);
                }}
                className="inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Tentar de novo
              </button>
              <Link
                href="/"
                className="inline-flex h-11 items-center rounded-md border border-primary/30 px-5 text-sm font-semibold text-primary"
              >
                Voltar ao site
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-muted border-t-primary" aria-hidden />
            <p className="text-muted-foreground">Abrindo o painel…</p>
          </>
        )}
      </div>
    );
  }

  const { user } = me;
  const isAdmin = user.role === "admin";
  const firstName = user.name.split(" ")[0];

  return (
    <PainelContext.Provider value={{ user, isAdmin, reportError }}>
      <div className="flex min-h-screen flex-col bg-background">
        <header className="sticky top-0 z-40 border-b border-border/60 bg-card">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
            <Link href="/painel" className="flex min-h-11 items-center gap-2.5">
              <Image src={logo} alt="" width={36} height={36} className="h-9 w-9 rounded-full" />
              <span className="leading-tight">
                <span className="block font-serif text-xl font-medium text-foreground">Ecclesia Londrina</span>
                <span className="block whitespace-nowrap text-xs text-muted-foreground">
                  {isAdmin ? "Painel da coordenação" : "Painel da paróquia"}
                </span>
              </span>
            </Link>
            <div className="flex items-center gap-1">
              <span className="mr-2 hidden text-sm text-muted-foreground sm:inline">Olá, {firstName}</span>
              <Link
                href="/"
                title="Ver site"
                className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium text-primary hover:bg-accent"
              >
                <ExternalLink className="h-4 w-4" aria-hidden />
                <span className="sr-only sm:not-sr-only">Ver site</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex h-11 items-center gap-1.5 rounded-md border border-border px-3 text-sm font-semibold text-foreground hover:bg-accent"
              >
                <LogOut className="h-4 w-4" aria-hidden />
                Sair
              </button>
            </div>
          </div>
          {isAdmin && (
            <nav aria-label="Painel" className="border-t border-border/60">
              <ul className="no-scrollbar mx-auto flex max-w-5xl gap-1 overflow-x-auto px-2">
                {ADMIN_LINKS.map(({ href, label, short, Icon }) => {
                  const active = pathname === href;
                  return (
                    <li key={href} className="shrink-0">
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "inline-flex h-12 items-center gap-2 whitespace-nowrap border-b-2 px-3 text-sm font-medium transition-colors",
                          active
                            ? "border-primary text-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <Icon className="hidden h-4 w-4 sm:block" aria-hidden />
                        <span className="sm:hidden">{short}</span>
                        <span className="hidden sm:inline">{label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">{children}</main>
      </div>
    </PainelContext.Provider>
  );
}

/** Para as telas que só a coordenação pode abrir. */
export function AdminOnly({ children }: { children: ReactNode }) {
  const { isAdmin } = usePainel();
  if (isAdmin) return <>{children}</>;
  return (
    <div className="rounded-[4px] border border-border bg-card px-6 py-12 text-center">
      <p className="text-lg text-foreground">Só a coordenação da arquidiocese pode abrir esta página.</p>
      <Link
        href="/painel"
        className="mt-4 inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground"
      >
        Voltar ao painel
      </Link>
    </div>
  );
}
