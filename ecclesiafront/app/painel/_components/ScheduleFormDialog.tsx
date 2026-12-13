"use client";

import { FormField, NativeSelect, inputClass } from "@/components/FormField";
import { Dialog, DialogCloseButton } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { DAY_NAMES, PUBLIC_TYPES, formatRange, typeLabel } from "@/lib/schedule";
import { shortTime, toMinutes } from "@/lib/time";
import { cn } from "@/lib/utils";
import { callApi } from "@/services/restClient";
import * as ScheduleApi from "@/services/schedule/api";
import type { CreateSchedulePayload, Schedule } from "@/services/schedule/types";
import { useState } from "react";
import { usePainel } from "./PainelShell";

interface ScheduleFormDialogProps {
  churchId: number;
  /** Sem horário: cadastro novo. Com horário: edição. */
  schedule?: Schedule | null;
  onClose: () => void;
  onSaved: () => void;
}

type Errors = Partial<Record<"dayOfWeek" | "startsAt" | "endsAt", string>>;

export default function ScheduleFormDialog({ churchId, schedule, onClose, onSaved }: ScheduleFormDialogProps) {
  const { reportError } = usePainel();
  const isEdit = !!schedule;

  const [type, setType] = useState(schedule?.type ?? "mass");
  const [dayOfWeek, setDayOfWeek] = useState(schedule ? String(schedule.dayOfWeek) : "");
  const [startsAt, setStartsAt] = useState(shortTime(schedule?.startsAt));
  const [endsAt, setEndsAt] = useState(shortTime(schedule?.endsAt));
  const [title, setTitle] = useState(schedule?.title ?? "");
  const [info, setInfo] = useState(schedule?.additionalInformation ?? "");
  const [isActive, setIsActive] = useState(schedule?.isActive ?? true);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const typeOptions = PUBLIC_TYPES.map((t) => ({ value: t.value as string, label: t.label }));
  if (!typeOptions.some((t) => t.value === type)) typeOptions.push({ value: type, label: typeLabel(type) });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (dayOfWeek === "") next.dayOfWeek = "Escolha o dia da semana.";
    if (!startsAt) next.startsAt = "Informe a hora de início.";
    if (startsAt && endsAt && toMinutes(endsAt) <= toMinutes(startsAt)) {
      next.endsAt = "O fim precisa ser depois do início.";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    const fields: Omit<CreateSchedulePayload, "churchId"> = {
      type,
      dayOfWeek: Number(dayOfWeek),
      startsAt,
      endsAt: endsAt || null,
      title: title.trim() || null,
      additionalInformation: info.trim() || null,
      isActive,
      isRecurring: schedule?.isRecurring ?? true,
    };

    setSaving(true);
    try {
      if (schedule) {
        await callApi(() => ScheduleApi.updateSchedule(schedule.id, fields), "Não foi possível salvar o horário.");
      } else {
        await callApi(
          () => ScheduleApi.createSchedule({ churchId, ...fields }),
          "Não foi possível salvar o horário.",
        );
      }
      toast({
        title: isEdit ? "Horário atualizado" : "Horário adicionado",
        description: `${typeLabel(type)}, ${DAY_NAMES[Number(dayOfWeek)].toLowerCase()}, ${formatRange(startsAt, endsAt)}${
          isActive ? "." : ". Ele está fora do site."
        }`,
      });
      onSaved();
      onClose();
    } catch (error) {
      reportError(error, "Não foi possível salvar o horário");
      setSaving(false);
    }
  };

  return (
    <Dialog onClose={onClose} labelledBy="horario-titulo" className="sm:max-w-lg">
      <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
        <h2 id="horario-titulo" className="font-serif text-2xl font-medium text-foreground">
          {isEdit ? "Editar horário" : "Novo horário"}
        </h2>
        <DialogCloseButton onClose={onClose} />
      </div>

      <form
        id="form-horario"
        onSubmit={handleSubmit}
        noValidate
        className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5"
      >
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-foreground">Tipo</legend>
          <div className="grid grid-cols-3 gap-2">
            {typeOptions.map((t) => (
              <label
                key={t.value}
                className={cn(
                  "flex h-12 cursor-pointer items-center justify-center rounded-md border text-base font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-lapis",
                  type === t.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-card text-foreground hover:bg-accent",
                )}
              >
                <input
                  type="radio"
                  name="tipo"
                  value={t.value}
                  checked={type === t.value}
                  onChange={() => setType(t.value)}
                  className="sr-only"
                />
                {t.label}
              </label>
            ))}
          </div>
        </fieldset>

        <FormField id="dia" label="Dia da semana" error={errors.dayOfWeek}>
          <NativeSelect
            id="dia"
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(e.target.value)}
            aria-invalid={!!errors.dayOfWeek}
          >
            <option value="">Escolha o dia</option>
            {DAY_NAMES.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </NativeSelect>
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField id="inicio" label="Começa às" error={errors.startsAt}>
            <input
              id="inicio"
              type="time"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              className={inputClass}
              aria-invalid={!!errors.startsAt}
            />
          </FormField>
          <FormField id="fim" label="Termina às" optional error={errors.endsAt}>
            <input
              id="fim"
              type="time"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              className={inputClass}
              aria-invalid={!!errors.endsAt}
            />
          </FormField>
        </div>
        <p className="-mt-3 text-sm text-muted-foreground">
          Preencha o fim na confissão e na adoração. Na missa, pode deixar em branco.
        </p>

        <FormField id="titulo" label="Título" optional hint="Ex.: Missa das crianças">
          <input
            id="titulo"
            type="text"
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
        </FormField>

        <FormField id="observacao" label="Observação" optional hint="Ex.: Missa com tradução em Libras">
          <textarea
            id="observacao"
            maxLength={300}
            rows={2}
            value={info}
            onChange={(e) => setInfo(e.target.value)}
            className={cn(inputClass, "h-auto min-h-20 py-3")}
          />
        </FormField>

        <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-md border border-input bg-card px-4 py-3">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="mt-0.5 h-6 w-6 shrink-0 accent-[var(--primary)]"
          />
          <span>
            <span className="block text-base font-medium text-foreground">Mostrar no site</span>
            <span className="block text-sm text-muted-foreground">
              Desmarque para esconder este horário sem apagar (por exemplo, nas férias).
            </span>
          </span>
        </label>
      </form>

      <div className="flex flex-col-reverse gap-2 border-t border-border/60 bg-card px-5 py-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-12 items-center justify-center rounded-md border border-border px-5 text-base font-medium text-foreground hover:bg-accent"
        >
          Cancelar
        </button>
        <button
          type="submit"
          form="form-horario"
          disabled={saving}
          className="inline-flex h-12 items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {saving ? "Salvando…" : "Salvar horário"}
        </button>
      </div>
    </Dialog>
  );
}
