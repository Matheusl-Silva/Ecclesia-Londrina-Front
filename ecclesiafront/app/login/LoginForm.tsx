"use client";

import { FormField, inputClass } from "@/components/FormField";
import { setToken } from "@/lib/auth";
import { useToken } from "@/lib/useToken";
import { callApi, errorMessage } from "@/services/restClient";
import * as UserApi from "@/services/user/api";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useToken();
  const expired = searchParams.get("expirou") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && !loading) router.replace("/painel");
  }, [token, loading, router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Preencha o e-mail e a senha.");
      return;
    }
    setLoading(true);
    try {
      const data = await callApi<{ accessToken?: string }>(
        () => UserApi.login(email.trim(), password),
        "Não foi possível entrar. Confira o e-mail e a senha.",
      );
      if (!data?.accessToken) throw new Error("Não foi possível entrar. Tente de novo.");
      setToken(data.accessToken);
      router.replace("/painel");
    } catch (err) {
      setError(errorMessage(err, "Não foi possível entrar. Tente de novo."));
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card p-6 shadow-lg shadow-primary/5 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-primary">
          <KeyRound className="h-6 w-6" aria-hidden />
        </span>
        <div>
          <h1 className="font-serif text-3xl font-medium text-primary">Entrar</h1>
          <p className="text-sm text-muted-foreground">Acesso das paróquias e da coordenação</p>
        </div>
      </div>

      {expired && !error && (
        <p className="mb-5 rounded-md border border-gold/60 bg-[#fffaeb] px-4 py-3 text-sm text-[#4d3a00]">
          Sua sessão terminou. Entre de novo para continuar.
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormField id="email" label="E-mail">
          <input
            id="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            aria-invalid={!!error}
          />
        </FormField>

        <FormField id="senha" label="Senha">
          <div className="relative">
            <input
              id="senha"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputClass} pr-12`}
              aria-invalid={!!error}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Esconder a senha" : "Mostrar a senha"}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </FormField>

        {error && (
          <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex h-12 w-full items-center justify-center rounded-md bg-primary text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {loading ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
        Não tem acesso? Peça à coordenação da arquidiocese para cadastrar a secretaria da sua paróquia.
      </p>
    </div>
  );
}
