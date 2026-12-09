"use client";

import { FormField, NativeSelect, inputClass } from "@/components/FormField";
import { toast } from "@/hooks/use-toast";
import { DAY_NAMES, PUBLIC_TYPES } from "@/lib/schedule";
import { toMinutes } from "@/lib/time";
import { callApi, errorMessage } from "@/services/restClient";
import * as ChurchApi from "@/services/church/api";
import type { Church, CreateChurchPayload } from "@/services/church/types";
import * as ScheduleApi from "@/services/schedule/api";
import { isCnpj } from "@nathanmgalante/n-js-utils";
import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePainel } from "../../_components/PainelShell";

type FieldKey =
  | "name"
  | "cnpj"
  | "email"
  | "phone"
  | "logoUrl"
  | "street"
  | "number"
  | "complement"
  | "neighborhood"
  | "city"
  | "postalCode";

const EMPTY: Record<FieldKey, string> = {
  name: "",
  cnpj: "",
  email: "",
  phone: "",
  logoUrl: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "Londrina",
  postalCode: "",
};

const REQUIRED: Partial<Record<FieldKey, string>> = {
  name: "Informe o nome da paróquia.",
  cnpj: "Informe o CNPJ.",
  email: "Informe o e-mail.",
  phone: "Informe o telefone.",
  street: "Informe a rua.",
  number: "Informe o número.",
  neighborhood: "Informe o bairro.",
  city: "Informe a cidade.",
  postalCode: "Informe o CEP.",
};

interface Row {
  key: number;
  type: string;
  dayOfWeek: string;
  startsAt: string;
  endsAt: string;
  error?: string;
}

let rowKey = 0;
const newRow = (): Row => ({ key: ++rowKey, type: "mass", dayOfWeek: "", startsAt: "", endsAt: "" });

export default function NovaParoquiaForm() {
  const router = useRouter();
  const { reportError } = usePainel();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [rows, setRows] = useState<Row[]>([]);
  const [saving, setSaving] = useState(false);

  const set = (key: FieldKey) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const updateRow = (key: number, patch: Partial<Row>) =>
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch, error: undefined } : r)));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const next: Partial<Record<FieldKey, string>> = {};
    (Object.keys(REQUIRED) as FieldKey[]).forEach((key) => {
      if (!form[key].trim()) next[key] = REQUIRED[key];
    });
    if (form.cnpj.trim() && !isCnpj(form.cnpj.trim())) next.cnpj = "CNPJ inválido. Confira os números.";
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Confira o e-mail.";
    if (form.number.trim() && !/^\d+$/.test(form.number.trim())) next.number = "Use só números.";
    if (form.phone.trim() && !/^\(?[1-9]{2}\)?\s?9?\d{4}-?\d{4}$/.test(form.phone.trim())) {
      next.phone = "Telefone inválido. Use (43) 3333-4444 ou (43) 99999-9999.";
    }
    if (form.logoUrl.trim() && !/^https:\/\/\S+$/.test(form.logoUrl.trim())) {
      next.logoUrl = "O endereço do logo precisa começar com https://";
    }

    const checkedRows = rows.map((r) => {
      let error: string | undefined;
      if (r.dayOfWeek === "") error = "Escolha o dia.";
      else if (!r.startsAt) error = "Informe a hora de início.";
      else if (r.endsAt && toMinutes(r.endsAt) <= toMinutes(r.startsAt)) error = "O fim precisa ser depois do início.";
      return { ...r, error };
    });
    setRows(checkedRows);
    setErrors(next);
    if (Object.keys(next).length || checkedRows.some((r) => r.error)) {
      toast({ variant: "destructive", title: "Confira os campos marcados" });
      return;
    }

    const payload: CreateChurchPayload = {
      name: form.name.trim(),
      cnpj: form.cnpj.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      street: form.street.trim(),
      number: Number(form.number.trim()),
      neighborhood: form.neighborhood.trim(),
      city: form.city.trim(),
      postalCode: form.postalCode.trim(),
      ...(form.complement.trim() ? { complement: form.complement.trim() } : {}),
      ...(form.logoUrl.trim() ? { logoUrl: form.logoUrl.trim() } : {}),
    };

    setSaving(true);
    let church: Church;
    try {
      church = await callApi<Church>(() => ChurchApi.createChurch(payload), "Não foi possível cadastrar a paróquia.");
    } catch (error) {
      reportError(error, "Não foi possível cadastrar a paróquia");
      setSaving(false);
      return;
    }

    const results = await Promise.allSettled(
      checkedRows.map((r) =>
        callApi(() =>
          ScheduleApi.createSchedule({
            churchId: church.id,
            type: r.type,
            dayOfWeek: Number(r.dayOfWeek),
            startsAt: r.startsAt,
            endsAt: r.endsAt || null,
            isActive: true,
            isRecurring: true,
          }),
        ),
      ),
    );
    const failed = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");

    if (failed.length) {
      toast({
        variant: "destructive",
        title: "Paróquia cadastrada, mas faltaram horários",
        description: `${failed.length} de ${results.length} horário(s) não foram salvos (${errorMessage(
          failed[0].reason,
        )}). Confira e complete no painel.`,
      });
    } else {
      toast({
        title: "Paróquia cadastrada",
        description: results.length
          ? `${church.name} já aparece no site com ${results.length} horário(s).`
          : `${church.name} já aparece no site. Agora cadastre os horários.`,
      });
    }
    router.push(`/painel?paroquia=${church.id}`);
  };

  const field = (
    key: FieldKey,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
    optional = false,
    className?: string,
  ) => (
    <FormField id={`nova-${key}`} label={label} error={errors[key]} optional={optional} className={className}>
      <input
        id={`nova-${key}`}
        value={form[key]}
        onChange={set(key)}
        className={inputClass}
        aria-invalid={!!errors[key]}
        {...props}
      />
    </FormField>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-medium text-primary sm:text-4xl">Nova paróquia</h1>
        <p className="mt-1 text-muted-foreground">
          Os dados aparecem no site para os fiéis. Depois, cadastre o acesso da secretaria em “Novo usuário”.
        </p>
      </div>

      <section className="space-y-4 rounded-xl border border-border/70 bg-card p-4 shadow-sm sm:p-6">
        <h2 className="font-serif text-2xl font-medium text-foreground">Dados da paróquia</h2>
        {field("name", "Nome da paróquia", { placeholder: "Ex.: Paróquia São Pedro", maxLength: 150 })}
        <div className="grid gap-4 sm:grid-cols-2">
          {field("cnpj", "CNPJ", { inputMode: "numeric", placeholder: "00.000.000/0000-00", maxLength: 18 })}
          {field("phone", "Telefone", { type: "tel", inputMode: "tel", placeholder: "(43) 3333-4444", maxLength: 20 })}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("email", "E-mail", { type: "email", inputMode: "email", placeholder: "secretaria@paroquia.org.br" })}
          {field(
            "logoUrl",
            "Endereço do logo",
            { type: "url", placeholder: "https://…", maxLength: 500 },
            true,
          )}
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-border/70 bg-card p-4 shadow-sm sm:p-6">
        <h2 className="font-serif text-2xl font-medium text-foreground">Endereço</h2>
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
          {field("street", "Rua", { placeholder: "Ex.: Rua Sergipe", maxLength: 150 })}
          {field("number", "Número", { inputMode: "numeric", maxLength: 6 })}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("complement", "Complemento", { maxLength: 100 }, true)}
          {field("neighborhood", "Bairro", { placeholder: "Ex.: Centro", maxLength: 100 })}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("city", "Cidade", { maxLength: 50 })}
          {field("postalCode", "CEP", { inputMode: "numeric", placeholder: "86000-000", maxLength: 9 })}
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-border/70 bg-card p-4 shadow-sm sm:p-6">
        <div>
          <h2 className="font-serif text-2xl font-medium text-foreground">Horários</h2>
          <p className="text-sm text-muted-foreground">
            Pode cadastrar agora ou depois, no painel. O fim é opcional; use na confissão e na adoração.
          </p>
        </div>

        {rows.length > 0 && (
          <ul className="space-y-3">
            {rows.map((row, index) => (
              <li key={row.key} className="rounded-lg border border-border bg-background p-3 sm:p-4">
                <div className="grid gap-3 sm:grid-cols-[9rem_1fr_7.5rem_7.5rem_auto] sm:items-end">
                  <FormField id={`tipo-${row.key}`} label="Tipo">
                    <NativeSelect
                      id={`tipo-${row.key}`}
                      value={row.type}
                      onChange={(e) => updateRow(row.key, { type: e.target.value })}
                    >
                      {PUBLIC_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </NativeSelect>
                  </FormField>
                  <FormField id={`dia-${row.key}`} label="Dia">
                    <NativeSelect
                      id={`dia-${row.key}`}
                      value={row.dayOfWeek}
                      onChange={(e) => updateRow(row.key, { dayOfWeek: e.target.value })}
                    >
                      <option value="">Escolha o dia</option>
                      {DAY_NAMES.map((name, i) => (
                        <option key={name} value={i}>
                          {name}
                        </option>
                      ))}
                    </NativeSelect>
                  </FormField>
                  <div className="grid grid-cols-2 gap-3 sm:contents">
                    <FormField id={`inicio-${row.key}`} label="Começa às">
                      <input
                        id={`inicio-${row.key}`}
                        type="time"
                        value={row.startsAt}
                        onChange={(e) => updateRow(row.key, { startsAt: e.target.value })}
                        className={inputClass}
                      />
                    </FormField>
                    <FormField id={`fim-${row.key}`} label="Termina às" optional>
                      <input
                        id={`fim-${row.key}`}
                        type="time"
                        value={row.endsAt}
                        onChange={(e) => updateRow(row.key, { endsAt: e.target.value })}
                        className={inputClass}
                      />
                    </FormField>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRows((prev) => prev.filter((r) => r.key !== row.key))}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-destructive/30 px-3 text-sm font-medium text-destructive hover:bg-destructive/5"
                    aria-label={`Tirar o horário ${index + 1}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                    <span className="sm:sr-only">Tirar</span>
                  </button>
                </div>
                {row.error && (
                  <p role="alert" className="mt-2 text-sm text-destructive">
                    {row.error}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={() => setRows((prev) => [...prev, newRow()])}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md border-2 border-dashed border-primary/30 text-base font-medium text-primary hover:bg-accent"
        >
          <Plus className="h-5 w-5" aria-hidden />
          Adicionar horário
        </button>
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
          {saving ? "Salvando…" : "Cadastrar paróquia"}
        </button>
      </div>
    </form>
  );
}
