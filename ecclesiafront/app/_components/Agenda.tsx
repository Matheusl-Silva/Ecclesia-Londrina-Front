"use client";

import { groupByTime, stillAhead, untilText } from "@/lib/agenda";
import { DAY_NAMES, PUBLIC_TYPES, type PublicType } from "@/lib/schedule";
import { addDays, displayTime, type BrasiliaDay } from "@/lib/time";
import { useBrasiliaNow } from "@/lib/useBrasiliaNow";
import { cn } from "@/lib/utils";
import { callApi } from "@/services/restClient";
import type { ChurchSummary } from "@/services/church/types";
import * as ScheduleApi from "@/services/schedule/api";
import type { AgendaItem } from "@/services/schedule/types";
import { ChevronDown } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import ChurchDetailModal from "./ChurchDetailModal";

/** Endereço (#missas, #confissoes, #adoracao) de cada aba, para as portas da página levarem direto a ela. */
const HASHES: Record<PublicType, string> = { mass: "missas", confession: "confissoes", adoration: "adoracao" };

function typeFromHash(hash: string): PublicType | null {
  const found = (Object.entries(HASHES) as [PublicType, string][]).find(([, h]) => `#${h}` === hash);
  return found ? found[0] : null;
}

function dayLabel(day: BrasiliaDay, offset: number) {
  if (offset === 0) return "Hoje";
  if (offset === 1) return "Amanhã";
  return `${DAY_NAMES[day.dayOfWeek].split("-")[0]}, ${day.day}`;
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
  const [showPast, setShowPast] = useState(false);
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState<ChurchSummary | null>(null);
  const [result, setResult] = useState<{ key: string; items: AgendaItem[]; error: boolean } | null>(null);

  // As portas e o botão da capa mudam o endereço para #missas, #confissoes ou #adoracao.
  useEffect(() => {
    const sync = () => {
      const fromHash = typeFromHash(window.location.hash);
      if (fromHash) {
        setType(fromHash);
        setOffset(0);
        setShowPast(false);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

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

  const ahead = isToday && now ? stillAhead(allItems, now.minutes) : allItems;
  const pastCount = allItems.length - ahead.length;
  const groups = groupByTime(isToday && showPast ? allItems : ahead);

  const typeInfo = PUBLIC_TYPES.find((t) => t.value === type)!;

  return (
    <section aria-labelledby="horarios-titulo" className="relative border-t border-border bg-muted">
      {/* Âncoras das portas: cada uma abre a lista na aba certa */}
      {Object.values(HASHES).map((h) => (
        <span key={h} id={h} aria-hidden className="absolute top-0 scroll-mt-4" />
      ))}

      <div className="mx-auto max-w-[960px] px-5 pb-16 pt-12 lg:px-12">
        <h2 id="horarios-titulo" className="text-[1.75rem] leading-tight lg:text-[2.2rem]">
          Horários
        </h2>

        <div role="group" aria-label="O que você procura" className="mb-3 mt-5 flex flex-wrap gap-2">
          {PUBLIC_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              aria-pressed={t.value === type}
              onClick={() => {
                setType(t.value);
                setShowPast(false);
              }}
              className={cn(
                "min-h-11 rounded-full border px-[18px] text-base font-semibold transition-colors",
                t.value === type
                  ? "border-lapis bg-lapis text-white"
                  : "border-input bg-white text-foreground hover:border-lapis",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div role="group" aria-label="Dia" className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 lg:mx-0 lg:px-0">
          {days.length === 0
            ? Array.from({ length: 5 }, (_, i) => <span key={i} className="my-3 h-5 w-16 shrink-0 rounded bg-border" />)
            : days.map((d, i) => (
                <button
                  key={d.date}
                  type="button"
                  aria-pressed={i === offset}
                  onClick={() => {
                    setOffset(i);
                    setShowPast(false);
                  }}
                  className={cn(
                    "min-h-11 shrink-0 whitespace-nowrap border-b-2 px-3 text-[0.98rem] transition-colors",
                    i === offset
                      ? "border-rubric font-bold text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {dayLabel(d, i)}
                </button>
              ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <div className="flex items-center gap-3 text-muted-foreground">
            <label htmlFor="bairro-agenda" className="text-base">
              Bairro
            </label>
            <div className="relative w-[15.5rem] max-w-[60vw]">
              <select
                id="bairro-agenda"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="h-11 w-full appearance-none rounded border border-input bg-white pl-3 pr-10 text-base text-foreground"
              >
                <option value="">Todos os bairros</option>
                {neighborhoods.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground" aria-hidden />
            </div>
          </div>

          {isToday && pastCount > 0 && (
            <button
              type="button"
              onClick={() => setShowPast((v) => !v)}
              className="min-h-11 text-base text-lapis underline underline-offset-4"
            >
              {showPast ? "Esconder os horários que já passaram" : "Mostrar os horários que já passaram"}
            </button>
          )}
        </div>

        <div className="mt-5" aria-busy={isLoading} aria-live="polite">
          {isLoading ? (
            <ul aria-label="Carregando horários">
              {[0, 1, 2].map((i) => (
                <li key={i} className="grid grid-cols-[5rem_1fr] gap-4 border-t border-border py-4">
                  <span className="h-6 w-14 rounded bg-border" />
                  <span className="space-y-2">
                    <span className="block h-4 w-2/3 rounded bg-border" />
                    <span className="block h-3 w-1/3 rounded bg-border" />
                  </span>
                </li>
              ))}
            </ul>
          ) : hasError ? (
            <div className="border-t border-border py-6">
              <p>Não foi possível carregar os horários agora.</p>
              <button
                type="button"
                onClick={() => setRetry((n) => n + 1)}
                className="mt-3 inline-flex min-h-11 items-center rounded border border-foreground bg-white px-5 font-semibold hover:bg-accent"
              >
                Tentar de novo
              </button>
            </div>
          ) : groups.length === 0 ? (
            <div className="border-t border-border py-6">
              <p>
                {isToday && allItems.length > 0
                  ? `Não há mais ${typeInfo.label.toLowerCase()} hoje${neighborhood ? ` em ${neighborhood}` : ""}.`
                  : `${typeInfo.none} cadastrada para este dia${neighborhood ? ` em ${neighborhood}` : ""}.`}
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {offset < 6 && (
                  <button
                    type="button"
                    onClick={() => setOffset(offset + 1)}
                    className="inline-flex min-h-11 items-center rounded bg-rubric px-5 font-semibold text-white hover:bg-[#741219]"
                  >
                    {isToday ? "Ver amanhã" : "Ver o dia seguinte"}
                  </button>
                )}
                {neighborhood && (
                  <button
                    type="button"
                    onClick={() => setNeighborhood("")}
                    className="inline-flex min-h-11 items-center rounded border border-foreground bg-white px-5 font-semibold hover:bg-accent"
                  >
                    Ver todos os bairros
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div>
              {groups.map((group) => {
                const diff = isToday && now ? group.minutes - now.minutes : null;
                const status =
                  diff === null ? null : diff < -15 ? "já passou" : diff <= 0 ? "agora" : diff <= 120 ? untilText(diff, true) : null;
                return (
                  <div key={group.time} className="grid grid-cols-[5rem_1fr] gap-4 border-t border-border py-4">
                    <p className="horas font-serif text-[1.55rem] leading-none text-rubric">
                      {displayTime(group.time)}
                      {status && (
                        <span className="mt-1.5 block font-sans text-[0.85rem] leading-tight text-muted-foreground">
                          {status}
                        </span>
                      )}
                    </p>
                    <ul>
                      {group.items.map((item) => {
                        const note = [item.title, item.additionalInformation].filter(Boolean).join(". ");
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => setSelected(item.church)}
                              className="group block w-full pb-2.5 pt-0.5 text-left"
                            >
                              <span className="block font-semibold leading-snug group-hover:underline group-hover:decoration-gold group-hover:underline-offset-[3px]">
                                {item.church.name}
                              </span>
                              <span className="block text-[0.95rem] leading-snug text-muted-foreground">
                                {item.church.neighborhood}
                                {item.endsAt ? `. Até ${displayTime(item.endsAt)}` : ""}
                                {note ? `. ${note}` : ""}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {selected && <ChurchDetailModal church={selected} onClose={() => setSelected(null)} />}
    </section>
  );
};

export default Agenda;
