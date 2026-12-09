"use client";

import { FormField, NativeSelect } from "@/components/FormField";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "@/hooks/use-toast";
import { DAY_NAMES, formatRange, groupByDay, isSpecialDate, sortByTime, typeLabel } from "@/lib/schedule";
import { shortDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { callApi } from "@/services/restClient";
import * as ChurchApi from "@/services/church/api";
import type { Church } from "@/services/church/types";
import * as ScheduleApi from "@/services/schedule/api";
import type { Schedule } from "@/services/schedule/types";
import { EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import ChurchDataForm from "./ChurchDataForm";
import { usePainel } from "./PainelShell";
import ScheduleFormDialog from "./ScheduleFormDialog";

const TYPE_ORDER = ["mass", "confession", "adoration"];
const typeRank = (type: string) => {
  const i = TYPE_ORDER.indexOf(type);
  return i === -1 ? TYPE_ORDER.length : i;
};

const TYPE_STYLES: Record<string, string> = {
  mass: "bg-accent text-primary",
  confession: "bg-[#f3ecff] text-[#4c2a85]",
  adoration: "bg-[#fff4cc] text-[#5c4500]",
};

export default function PainelHome() {
  const { user, isAdmin, reportError } = usePainel();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [churches, setChurches] = useState<Church[] | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    callApi<Church[]>(() => ChurchApi.searchChurches({}))
      .then((list) => setChurches(Array.isArray(list) ? list : []))
      .catch((error) => reportError(error, "Não foi possível carregar as paróquias"));
  }, [isAdmin, reportError]);

  const paramId = Number(searchParams.get("paroquia")) || null;
  const churchId = isAdmin ? (paramId ?? user.churchId ?? churches?.[0]?.id ?? null) : user.churchId;

  return (
    <div className="space-y-6">
      {isAdmin && (
        <div className="rounded-xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
          <FormField id="escolher-paroquia" label="Paróquia que você está editando">
            <NativeSelect
              id="escolher-paroquia"
              value={churchId ?? ""}
              disabled={!churches}
              onChange={(e) => router.replace(`${pathname}?paroquia=${e.target.value}`, { scroll: false })}
            >
              {!churches && churchId && <option value={churchId}>Carregando…</option>}
              {churches?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.neighborhood}
                </option>
              ))}
            </NativeSelect>
          </FormField>
        </div>
      )}

      {churchId ? (
        <ChurchWorkspace key={churchId} churchId={churchId} />
      ) : (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-foreground">
          {isAdmin
            ? "Nenhuma paróquia cadastrada ainda. Use “Nova paróquia” para começar."
            : "Seu acesso ainda não está ligado a uma paróquia. Fale com a coordenação da arquidiocese."}
        </div>
      )}
    </div>
  );
}

function ChurchWorkspace({ churchId }: { churchId: number }) {
  const { reportError } = usePainel();
  const [data, setData] = useState<{ church: Church | null; schedules: Schedule[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  const [editing, setEditing] = useState<Schedule | "new" | null>(null);
  const [removing, setRemoving] = useState<Schedule | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      callApi<Church[]>(() => ChurchApi.searchChurches({ id: churchId })),
      callApi<Schedule[]>(() => ScheduleApi.getSchedules(churchId)),
    ])
      .then(([churches, schedules]) => {
        if (!active) return;
        setFailed(false);
        setData({ church: churches?.[0] ?? null, schedules: Array.isArray(schedules) ? schedules : [] });
      })
      .catch((error) => {
        if (!active) return;
        setFailed(true);
        reportError(error, "Não foi possível carregar a paróquia");
      });
    return () => {
      active = false;
    };
  }, [churchId, version, reportError]);

  const reload = () => setVersion((v) => v + 1);

  if (!data) {
    return failed ? (
      <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
        <p className="text-foreground">Não foi possível carregar a paróquia.</p>
        <button
          type="button"
          onClick={reload}
          className="mt-4 inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          Tentar de novo
        </button>
      </div>
    ) : (
      <div className="space-y-4" aria-busy="true" aria-label="Carregando">
        <div className="h-10 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  const { church, schedules } = data;
  if (!church) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-foreground">
        Paróquia não encontrada.
      </div>
    );
  }

  const weekly = schedules.filter((s) => !isSpecialDate(s));
  const special = sortByTime(schedules.filter(isSpecialDate)).sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));
  const groups = groupByDay(weekly);

  const handleRemove = async () => {
    if (!removing) return;
    try {
      await callApi(() => ScheduleApi.removeSchedule(removing.id), "Não foi possível remover o horário.");
      toast({
        title: "Horário removido",
        description: `${typeLabel(removing.type)}, ${DAY_NAMES[removing.dayOfWeek].toLowerCase()}, ${formatRange(
          removing.startsAt,
          removing.endsAt,
        )}.`,
      });
      setRemoving(null);
      reload();
    } catch (error) {
      reportError(error, "Não foi possível remover o horário");
    }
  };

  const renderItem = (s: Schedule, prefix?: string) => {
    const when = `${DAY_NAMES[s.dayOfWeek].toLowerCase()}, ${formatRange(s.startsAt, s.endsAt)}`;
    const note = [s.title, s.additionalInformation].filter(Boolean).join(" · ");
    return (
      <li key={s.id} className="flex items-center gap-3 py-2.5 sm:gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {prefix && <span className="text-sm font-medium text-muted-foreground">{prefix}</span>}
            <span className="text-lg font-semibold tabular-nums text-foreground">{formatRange(s.startsAt, s.endsAt)}</span>
            {prefix && (
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                  TYPE_STYLES[s.type] ?? "bg-muted text-foreground",
                )}
              >
                {typeLabel(s.type)}
              </span>
            )}
            {!s.isActive && (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                <EyeOff className="h-3.5 w-3.5" aria-hidden />
                Fora do site
              </span>
            )}
          </div>
          {note && <p className="mt-0.5 text-sm text-muted-foreground">{note}</p>}
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setEditing(s)}
            title="Editar"
            className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-accent sm:px-4"
          >
            <Pencil className="h-4 w-4" aria-hidden />
            <span className="sr-only sm:not-sr-only">Editar</span>
            <span className="sr-only"> {typeLabel(s.type).toLowerCase()} de {when}</span>
          </button>
          <button
            type="button"
            onClick={() => setRemoving(s)}
            title="Remover"
            className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-md border border-destructive/30 px-3 text-sm font-medium text-destructive hover:bg-destructive/5 sm:px-4"
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            <span className="sr-only sm:not-sr-only">Remover</span>
            <span className="sr-only"> {typeLabel(s.type).toLowerCase()} de {when}</span>
          </button>
        </div>
      </li>
    );
  };

  return (
    <>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-dark">{church.neighborhood}</p>
        <h1 className="mt-1 font-serif text-3xl font-medium leading-tight text-primary sm:text-4xl">{church.name}</h1>
      </div>

      <section aria-labelledby="horarios-titulo" className="rounded-xl border border-border/70 bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 id="horarios-titulo" className="font-serif text-2xl font-medium text-foreground">
              Horários
            </h2>
            <p className="text-sm text-muted-foreground">O que está aqui aparece no site, menos o que estiver fora do site.</p>
          </div>
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 text-base font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-5 w-5" aria-hidden />
            Adicionar horário
          </button>
        </div>

        {groups.length === 0 && special.length === 0 ? (
          <p className="px-5 py-10 text-center text-muted-foreground">
            Nenhum horário cadastrado. Toque em “Adicionar horário” para começar.
          </p>
        ) : (
          <div className="divide-y divide-border/60">
            {groups.map(({ day, items }) => {
              const types = [...new Set(items.map((s) => s.type))].sort((a, b) => typeRank(a) - typeRank(b));
              return (
                <div key={day} className="px-4 py-4 sm:px-5">
                  <h3 className="font-sans text-base font-semibold text-primary">{DAY_NAMES[day]}</h3>
                  {types.map((type) => (
                    <div key={type} className="mt-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {typeLabel(type)}
                      </p>
                      <ul className="divide-y divide-border/40">{items.filter((s) => s.type === type).map((s) => renderItem(s))}</ul>
                    </div>
                  ))}
                </div>
              );
            })}
            {special.length > 0 && (
              <div className="px-4 py-4 sm:px-5">
                <h3 className="font-sans text-base font-semibold text-primary">Datas especiais</h3>
                <ul className="divide-y divide-border/40">
                  {special.map((s) => renderItem(s, `${shortDate(s.date!)} (${DAY_NAMES[s.dayOfWeek].split("-")[0].toLowerCase()})`))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      <section aria-labelledby="dados-titulo" className="rounded-xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
        <h2 id="dados-titulo" className="font-serif text-2xl font-medium text-foreground">
          Dados da paróquia
        </h2>
        <p className="mb-5 text-sm text-muted-foreground">Endereço e contato que aparecem para os fiéis.</p>
        <ChurchDataForm church={church} onSaved={reload} />
      </section>

      {editing && (
        <ScheduleFormDialog
          churchId={church.id}
          schedule={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={reload}
        />
      )}

      {removing && (
        <ConfirmDialog
          title="Remover este horário?"
          description={`${typeLabel(removing.type)} de ${DAY_NAMES[removing.dayOfWeek].toLowerCase()}, ${formatRange(
            removing.startsAt,
            removing.endsAt,
          )}. Ele sai do site na hora. Se for só uma pausa, use “Editar” e desmarque “Mostrar no site”.`}
          confirmLabel="Remover"
          destructive
          onConfirm={handleRemove}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}
