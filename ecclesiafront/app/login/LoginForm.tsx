"use client";

import { FormField, inputClass } from "@/components/FormField";
import { setToken } from "@/lib/auth";
import { useToken } from "@/lib/useToken";
import { callApi, errorMessage } from "@/services/restClient";
import * as UserApi from "@/services/user/api";
import { Eye, EyeOff } from "lucide-react";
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
    <div className="publico w-full max-w-md">
      <div className="mb-7 text-center">
        <h1 className="text-[2.3rem] leading-tight">Entrar</h1>
        <p className="mt-1 text-muted-foreground">Acesso das secretarias paroquiais e da coordenação</p>
      </div>

      {expired && !error && (
        <p className="mb-5 border-l-2 border-rubric py-1 pl-4 text-foreground">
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
          <p role="alert" className="border-l-2 border-destructive py-1 pl-4 text-destructive">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex min-h-12 w-full items-center justify-center rounded bg-rubric text-[1.125rem] font-semibold text-white transition-colors hover:bg-[#741219] disabled:opacity-60"
        >
          {loading ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <p className="mt-6 text-center text-base leading-relaxed text-muted-foreground">
        Não tem acesso? Peça à coordenação da arquidiocese para cadastrar a secretaria da sua paróquia.
      </p>
    </div>
  );
}
