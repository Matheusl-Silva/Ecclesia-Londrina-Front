"use client";

import { FormField, NativeSelect, inputClass } from "@/components/FormField";
import { toast } from "@/hooks/use-toast";
import type { UserRole } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { callApi } from "@/services/restClient";
import * as ChurchApi from "@/services/church/api";
import type { Church } from "@/services/church/types";
import * as UserApi from "@/services/user/api";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePainel } from "../../_components/PainelShell";

const ROLES: { value: UserRole; label: string; description: string }[] = [
  {
    value: "paroquia",
    label: "Secretaria da paróquia",
    description: "Cuida dos horários e dos dados da própria paróquia.",
  },
  {
    value: "admin",
    label: "Administração da arquidiocese",
    description: "Vê e altera todas as paróquias e cadastra novos acessos.",
  },
];

type FieldKey = "name" | "email" | "password" | "role" | "churchId";

export default function NovoUsuarioForm() {
  const { reportError } = usePainel();
  const [churches, setChurches] = useState<Church[] | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole | "">("");
  const [churchId, setChurchId] = useState("");
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [saving, setSaving] = useState(false);

  const clear = (key: FieldKey) => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  useEffect(() => {
    callApi<Church[]>(() => ChurchApi.searchChurches({}))
      .then((list) => setChurches(Array.isArray(list) ? list : []))
      .catch((error) => {
        setChurches([]);
        reportError(error, "Não foi possível carregar as paróquias");
      });
  }, [reportError]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const next: Partial<Record<FieldKey, string>> = {};
    if (!name.trim()) next.name = "Informe o nome.";
    if (!email.trim()) next.email = "Informe o e-mail.";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Confira o e-mail.";
    if (!password) next.password = "Crie uma senha.";
    else if (password.length < 8) next.password = "A senha precisa ter pelo menos 8 caracteres.";
    if (!role) next.role = "Escolha o tipo de acesso.";
    if (!churchId) next.churchId = "Escolha a paróquia.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await callApi(
        () =>
          UserApi.createUser({
            name: name.trim(),
            email: email.trim(),
            password,
            role: role as UserRole,
            churchId: Number(churchId),
          }),
        "Não foi possível cadastrar o acesso.",
      );
      toast({
        title: "Acesso criado",
        description: `${name.trim()} já pode entrar com o e-mail ${email.trim()}. Passe a senha em mãos ou por telefone.`,
      });
      setName("");
      setEmail("");
      setPassword("");
      setRole("");
      setChurchId("");
    } catch (error) {
      reportError(error, "Não foi possível cadastrar o acesso");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-medium text-primary sm:text-4xl">Novo usuário</h1>
        <p className="mt-1 text-muted-foreground">Crie o acesso de quem vai cuidar dos horários no painel.</p>
      </div>

      <section className="space-y-4 rounded-xl border border-border/70 bg-card p-4 shadow-sm sm:p-6">
        <h2 className="font-serif text-2xl font-medium text-foreground">Pessoa</h2>
        <FormField id="usuario-nome" label="Nome completo" error={errors.name}>
          <input
            id="usuario-nome"
            value={name}
            maxLength={120}
            autoComplete="off"
            onChange={(e) => {
              setName(e.target.value);
              clear("name");
            }}
            className={inputClass}
            aria-invalid={!!errors.name}
          />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="usuario-email" label="E-mail" error={errors.email}>
            <input
              id="usuario-email"
              type="email"
              inputMode="email"
              autoComplete="off"
              value={email}
              maxLength={254}
              onChange={(e) => {
              setEmail(e.target.value);
              clear("email");
            }}
              className={inputClass}
              aria-invalid={!!errors.email}
            />
          </FormField>
          <FormField id="usuario-senha" label="Senha" hint="Pelo menos 8 caracteres." error={errors.password}>
            <div className="relative">
              <input
                id="usuario-senha"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                maxLength={72}
                onChange={(e) => {
              setPassword(e.target.value);
              clear("password");
            }}
                className={`${inputClass} pr-12`}
                aria-invalid={!!errors.password}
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
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-border/70 bg-card p-4 shadow-sm sm:p-6">
        <h2 className="font-serif text-2xl font-medium text-foreground">Acesso</h2>
        <fieldset aria-describedby={errors.role ? "usuario-papel-erro" : undefined}>
          <legend className="mb-1.5 text-sm font-medium text-foreground">Tipo de acesso</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {ROLES.map((r) => (
              <label
                key={r.value}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors",
                  role === r.value ? "border-primary bg-accent" : "border-input bg-card hover:bg-accent/60",
                )}
              >
                <input
                  type="radio"
                  name="papel"
                  value={r.value}
                  checked={role === r.value}
                  onChange={() => {
                    setRole(r.value);
                    clear("role");
                  }}
                  className="mt-1 h-5 w-5 shrink-0 accent-[var(--primary)]"
                />
                <span>
                  <span className="block text-base font-medium text-foreground">{r.label}</span>
                  <span className="block text-sm text-muted-foreground">{r.description}</span>
                </span>
              </label>
            ))}
          </div>
          {errors.role && (
            <p id="usuario-papel-erro" role="alert" className="mt-1.5 text-sm text-destructive">
              {errors.role}
            </p>
          )}
        </fieldset>

        <FormField
          id="usuario-paroquia"
          label="Paróquia"
          hint={role === "admin" ? "Para a coordenação, escolha a paróquia de referência." : undefined}
          error={errors.churchId}
        >
          <NativeSelect
            id="usuario-paroquia"
            value={churchId}
            disabled={!churches}
            onChange={(e) => {
              setChurchId(e.target.value);
              clear("churchId");
            }}
            aria-invalid={!!errors.churchId}
          >
            <option value="">{churches ? "Escolha a paróquia" : "Carregando…"}</option>
            {churches?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · {c.neighborhood}
              </option>
            ))}
          </NativeSelect>
        </FormField>
      </section>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link
          href="/painel"
          className="inline-flex h-12 items-center justify-center rounded-md border border-border px-5 text-base font-medium text-foreground hover:bg-accent"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-12 items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {saving ? "Salvando…" : "Criar acesso"}
        </button>
      </div>
    </form>
  );
}
