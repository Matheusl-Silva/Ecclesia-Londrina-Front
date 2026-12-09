"use client";

import { FormField, inputClass } from "@/components/FormField";
import { toast } from "@/hooks/use-toast";
import { callApi } from "@/services/restClient";
import * as ChurchApi from "@/services/church/api";
import type { Church, UpdateChurchPayload } from "@/services/church/types";
import { useState } from "react";
import { usePainel } from "./PainelShell";

type FieldKey = "name" | "logoUrl" | "phone" | "email" | "street" | "number" | "complement" | "neighborhood" | "city" | "postalCode";

const toForm = (church: Church): Record<FieldKey, string> => ({
  name: church.name ?? "",
  logoUrl: church.logoUrl ?? "",
  phone: church.phone ?? "",
  email: church.email ?? "",
  street: church.street ?? "",
  number: church.number != null ? String(church.number) : "",
  complement: church.complement ?? "",
  neighborhood: church.neighborhood ?? "",
  city: church.city ?? "",
  postalCode: church.postalCode ?? "",
});

const REQUIRED: Partial<Record<FieldKey, string>> = {
  name: "Informe o nome da paróquia.",
  phone: "Informe o telefone.",
  email: "Informe o e-mail.",
  street: "Informe a rua.",
  number: "Informe o número.",
  neighborhood: "Informe o bairro.",
  city: "Informe a cidade.",
  postalCode: "Informe o CEP.",
};

interface ChurchDataFormProps {
  church: Church;
  onSaved: () => void;
}

export default function ChurchDataForm({ church, onSaved }: ChurchDataFormProps) {
  const { isAdmin, reportError } = usePainel();
  const [initial, setInitial] = useState(() => toForm(church));
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [saving, setSaving] = useState(false);

  const set = (key: FieldKey) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const next: Partial<Record<FieldKey, string>> = {};
    (Object.keys(REQUIRED) as FieldKey[]).forEach((key) => {
      if (key === "name" && !isAdmin) return;
      if (!form[key].trim()) next[key] = REQUIRED[key];
    });
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Confira o e-mail.";
    if (form.number.trim() && !/^\d+$/.test(form.number.trim())) next.number = "Use só números.";
    if (form.phone.trim() && !/^\(?[1-9]{2}\)?\s?9?\d{4}-?\d{4}$/.test(form.phone.trim())) {
      next.phone = "Telefone inválido. Use (43) 3333-4444 ou (43) 99999-9999.";
    }
    if (form.logoUrl.trim() && !/^https:\/\/\S+$/.test(form.logoUrl.trim())) {
      next.logoUrl = "O endereço do logo precisa começar com https://";
    }
    setErrors(next);
    if (Object.keys(next).length) {
      toast({ variant: "destructive", title: "Confira os campos marcados" });
      return;
    }

    const changes: UpdateChurchPayload = {};
    (Object.keys(form) as FieldKey[]).forEach((key) => {
      if (!isAdmin && (key === "name" || key === "logoUrl")) return;
      const value = form[key].trim();
      if (value === initial[key].trim()) return;
      if (key === "number") changes.number = Number(value);
      else (changes as Record<string, string>)[key] = value;
    });

    if (!Object.keys(changes).length) {
      toast({ title: "Nada mudou", description: "Os dados já estão salvos." });
      return;
    }

    setSaving(true);
    try {
      await callApi(() => ChurchApi.updateChurch(church.id, changes), "Não foi possível salvar os dados.");
      setInitial(form);
      toast({ title: "Dados da paróquia salvos" });
      onSaved();
    } catch (error) {
      reportError(error, "Não foi possível salvar os dados");
    } finally {
      setSaving(false);
    }
  };

  const field = (key: FieldKey, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, optional = false) => (
    <FormField id={`paroquia-${key}`} label={label} error={errors[key]} optional={optional}>
      <input
        id={`paroquia-${key}`}
        value={form[key]}
        onChange={set(key)}
        className={inputClass}
        aria-invalid={!!errors[key]}
        {...props}
      />
    </FormField>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {isAdmin && (
        <div className="grid gap-4 sm:grid-cols-2">
          {field("name", "Nome da paróquia", { maxLength: 150 })}
          {field("logoUrl", "Endereço do logo", { type: "url", placeholder: "https://…", maxLength: 500 }, true)}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {field("phone", "Telefone", { type: "tel", inputMode: "tel", placeholder: "(43) 3333-4444", maxLength: 20 })}
        {field("email", "E-mail", { type: "email", inputMode: "email", maxLength: 120 })}
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        {field("street", "Rua", { maxLength: 150 })}
        {field("number", "Número", { inputMode: "numeric", maxLength: 6 })}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("complement", "Complemento", { maxLength: 100 }, true)}
        {field("neighborhood", "Bairro", { maxLength: 100 })}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("city", "Cidade", { maxLength: 50 })}
        {field("postalCode", "CEP", { inputMode: "numeric", placeholder: "86000-000", maxLength: 9 })}
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-12 w-full items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 sm:w-auto"
        >
          {saving ? "Salvando…" : "Salvar dados"}
        </button>
      </div>
    </form>
  );
}
