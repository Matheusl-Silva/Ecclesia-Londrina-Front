"use client";

import { NeighborhoodSelect } from "@/components/NeighborhoodSelect";
import { DAY_NAMES, DAY_SHORT, PUBLIC_TYPES, type PublicType } from "@/lib/schedule";
import { addDays, shortDate, shortTime, toMinutes, type BrasiliaDay } from "@/lib/time";
import { useBrasiliaNow } from "@/lib/useBrasiliaNow";
import { cn } from "@/lib/utils";
import { callApi } from "@/services/restClient";
import type { ChurchSummary } from "@/services/church/types";
import * as ScheduleApi from "@/services/schedule/api";
import type { AgendaItem } from "@/services/schedule/types";
import { CalendarX2, ChevronRight, Church, HandHeart, RefreshCw, Sun } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import ChurchDetailModal from "./ChurchDetailModal";

const TYPE_ICONS = { mass: Church, confession: HandHeart, adoration: Sun } as const;

type Status = { kind: "now" | "soon"; label: string } | null;

/** Fim em minutos; se passa da meia-noite (23:00–01:00), conta como o dia seguinte. */
const endMinutes = (item: AgendaItem): number | null => {
  if (!item.endsAt) return null;
  const start = toMinutes(item.startsAt);
  const end = toMinutes(item.endsAt);
  return end <= start ? end + 24 * 60 : end;
};

/** Sem hora de fim (missa), o horário segue na lista como "Agora" por 15 min. */
const GRACE_MINUTES = 15;
const visibleUntil = (item: AgendaItem): number => endMinutes(item) ?? toMinutes(item.startsAt) + GRACE_MINUTES;

function statusOf(item: AgendaItem, nowMinutes: number): Status {
  const start = toMinutes(item.startsAt);
  const end = visibleUntil(item);
  if (start <= nowMinutes && nowMinutes < end) return { kind: "now", label: "Agora" };
  const diff = start - nowMinutes;
  if (diff === 0) return { kind: "now", label: "Agora" };
  if (diff > 0 && diff < 60) return { kind: "soon", label: `em ${diff} min` };
  if (diff === 60) return { kind: "soon", label: "em 1 h" };
  return null;
}

function dayLabel(day: BrasiliaDay, offset: number) {
  if (offset === 0) return "Hoje";
  if (offset === 1) return "Amanhã";
  return DAY_NAMES[day.dayOfWeek].split("-")[0];
}

interface AgendaProps {
  neighborhoods: string[];
}

const Agenda = ({ neighborhoods }: AgendaProps) => {
  const now = useBrasiliaNow();
  const today = now?.date ?? null;

  const [offset, setOffset] = useState(0);
  const [type, setType] = useState<PublicType>("mass");
  const [neighborhood, setNeighborhood] = useState("");
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState<ChurchSummary | null>(null);
  const [result, setResult] = useState<{ key: string; items: AgendaItem[]; error: boolean } | null>(null);

  const days = useMemo(() => (today ? Array.from({ length: 7 }, (_, i) => addDays(today, i)) : []), [today]);
  const day = days[offset] ?? null;
  const date = day?.date ?? null;
  const requestKey = date ? `${date}|${type}|${neighborhood}|${retry}` : null;

  useEffect(() => {
    if (!date || !requestKey) return;
    const controller = new AbortController();
    callApi<AgendaItem[]>(() =>
      ScheduleApi.getAgenda({ date, type, neighborhood: neighborhood || undefined }, { signal: controller.signal }),
    )
      .then((items) => setResult({ key: requestKey, items: Array.isArray(items) ? items : [], error: false }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ key: requestKey, items: [], error: true });
      });
    return () => controller.abort();
  }, [requestKey, date, type, neighborhood]);

  const isLoading = !requestKey || result?.key !== requestKey;
  const hasError = !isLoading && result?.error;
  const allItems = !isLoading && result ? result.items : [];
  const isToday = offset === 0;

  const items =
    isToday && now
      ? allItems.filter((item) => toMinutes(item.startsAt) >= now.minutes || visibleUntil(item) > now.minutes)
      : allItems;

  const typeInfo = PUBLIC_TYPES.find((t) => t.value === type)!;
  const bairroText = neighborhood ? ` em ${neighborhood}` : "";

  let emptyTitle = "";
  if (isToday) {
    emptyTitle = allItems.length > 0 ? `${typeInfo.none} mais hoje${bairroText}.` : `${typeInfo.none} hoje${bairroText}.`;
  } else if (day) {
    const when = offset === 1 ? "amanhã" : `${DAY_NAMES[day.dayOfWeek].toLowerCase()}, ${shortDate(day.date)}`;
    emptyTitle = `${typeInfo.none} cadastrada para ${when}${bairroText}.`;
  }

  return (
    <section aria-labelledby="agenda-titulo" className="rounded-2xl border border-border/60 bg-card shadow-xl shadow-primary/10">
      <h2 id="agenda-titulo" className="sr-only">
        Próximos horários
      </h2>

      <div className="space-y-4 border-b border-border/60 p-4 sm:p-6">
        <div
          role="group"
          aria-label="Dia"
          className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-7 sm:px-0"
        >
          {days.length === 0
            ? Array.from({ length: 7 }, (_, i) => (
                <div key={i} className="h-16 min-w-[4.75rem] animate-pulse rounded-lg bg-muted sm:min-w-0" />
              ))
            : days.map((d, i) => {
                const active = i === offset;
                return (
                  <button
                    key={d.date}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setOffset(i)}
                    className={cn(
                      "flex h-16 min-w-[4.75rem] shrink-0 snap-start flex-col items-center justify-center rounded-lg border px-2 transition-colors sm:min-w-0",
                      active
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-accent",
                    )}
                  >
                    <span className="text-sm font-semibold">{dayLabel(d, i)}</span>
                    <span className={cn("text-xs", active ? "text-white/85" : "text-muted-foreground")}>
                      {i < 2 ? `${DAY_SHORT[d.dayOfWeek]}, ${shortDate(d.date)}` : shortDate(d.date)}
                    </span>
                  </button>
                );
              })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="group" aria-label="Tipo" className="grid grid-cols-3 gap-2 sm:flex">
            {PUBLIC_TYPES.map((t) => {
              const Icon = TYPE_ICONS[t.value];
              const active = t.value === type;
              return (
                <button
                  key={t.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setType(t.value)}
                  className={cn(
                    "inline-flex h-11 items-center justify-center gap-2 rounded-full border px-2 text-sm font-semibold transition-colors sm:px-4",
                    active
                      ? "border-gold bg-gold-light/40 text-[#4d3a00]"
                      : "border-border bg-card text-muted-foreground hover:border-gold hover:text-foreground",
                  )}
                >
                  <Icon className="hidden h-4 w-4 sm:block" aria-hidden />
                  {t.label}
                </button>
              );
            })}
          </div>
          <NeighborhoodSelect
            id="bairro-agenda"
            value={neighborhood}
            options={neighborhoods}
            onChange={setNeighborhood}
            className="sm:w-60"
          />
        </div>
      </div>

      <div aria-live="polite" aria-busy={isLoading}>
        {isLoading ? (
          <ul aria-label="Carregando horários" className="divide-y divide-border/50">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="flex items-center gap-4 px-4 py-4 sm:px-6">
                <div className="h-8 w-16 animate-pulse rounded bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                </div>
              </li>
            ))}
          </ul>
        ) : hasError ? (
          <div className="px-6 py-12 text-center">
            <p className="text-foreground">Não foi possível carregar a agenda agora.</p>
            <button
              type="button"
              onClick={() => setRetry((n) => n + 1)}
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <RefreshCw className="h-4 w-4" aria-hidden />
              Tentar de novo
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <CalendarX2 className="h-10 w-10 text-gold" strokeWidth={1.5} aria-hidden />
            <p className="mt-3 font-serif text-xl text-foreground">{emptyTitle}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {offset < 6 && (
                <button
                  type="button"
                  onClick={() => setOffset(offset + 1)}
                  className="inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  {isToday ? "Ver amanhã" : "Ver o dia seguinte"}
                </button>
              )}
              {neighborhood && (
                <button
                  type="button"
                  onClick={() => setNeighborhood("")}
                  className="inline-flex h-11 items-center rounded-md border border-primary/30 px-5 text-sm font-semibold text-primary hover:bg-accent"
                >
                  Ver todos os bairros
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <p className="px-4 pt-4 text-sm text-muted-foreground sm:px-6">
              {items.length === 1 ? "1 horário" : `${items.length} horários`}
              {isToday ? " a partir de agora" : ""}
              {bairroText}
            </p>
            <ul className="mt-2 divide-y divide-border/50">
              {items.map((item) => {
                const status = isToday && now ? statusOf(item, now.minutes) : null;
                const note = [item.title, item.additionalInformation].filter(Boolean).join(" · ");
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(item.church)}
                      className={cn(
                        "flex w-full items-center gap-4 border-l-4 px-4 py-4 text-left transition-colors hover:bg-accent sm:px-6",
                        status ? "border-gold bg-[#fffbeb]" : "border-transparent",
                      )}
                    >
                      <span className="w-20 shrink-0">
                        <span className="block text-2xl font-semibold leading-none tabular-nums text-primary">
                          {shortTime(item.startsAt)}
                        </span>
                        {item.endsAt && (
                          <span className="mt-1 block text-xs text-muted-foreground">
                            até {shortTime(item.endsAt)}
                          </span>
                        )}
                        {status && (
                          <span
                            className={cn(
                              "mt-1.5 inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold",
                              status.kind === "now" ? "bg-[#166534] text-white" : "bg-gold-light text-[#4d3a00]",
                            )}
                          >
                            {status.label}
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-snug text-foreground">{item.church.name}</span>
                        <span className="block text-sm text-muted-foreground">{item.church.neighborhood}</span>
                        {note && <span className="mt-0.5 block text-sm text-gold-dark">{note}</span>}
                      </span>
                      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <p className="border-t border-border/60 px-4 py-3 text-xs text-muted-foreground sm:px-6">
          Horários informados pelas paróquias. Em feriados e datas especiais, confirme com a secretaria.
        </p>
      </div>

      {selected && <ChurchDetailModal church={selected} onClose={() => setSelected(null)} />}
    </section>
  );
};

export default Agenda;
