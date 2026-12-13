"use client";

import { atChurch, groupByTime, shortChurchName, stillAhead, untilText } from "@/lib/agenda";
import { DAY_NAMES } from "@/lib/schedule";
import { displayTime, longDate } from "@/lib/time";
import { useBrasiliaNow } from "@/lib/useBrasiliaNow";
import { callApi } from "@/services/restClient";
import type { ChurchSummary } from "@/services/church/types";
import * as ScheduleApi from "@/services/schedule/api";
import type { AgendaItem } from "@/services/schedule/types";
import { useEffect, useState } from "react";
import ChurchDetailModal from "./ChurchDetailModal";

const MAX_ITEMS = 5;

/**
 * Texto da foto do topo e o quadro "Missas de hoje", como o "Today's Services" da Catedral de Norwich.
 * Sempre fala das missas de hoje, em toda a cidade.
 */
const CapaHoje = () => {
  const now = useBrasiliaNow();
  const today = now?.date ?? null;
  const [result, setResult] = useState<{ date: string; items: AgendaItem[]; error: boolean } | null>(null);
  const [selected, setSelected] = useState<ChurchSummary | null>(null);

  useEffect(() => {
    if (!today) return;
    const controller = new AbortController();
    callApi<AgendaItem[]>(() => ScheduleApi.getAgenda({ date: today, type: "mass" }, { signal: controller.signal }))
      .then((items) => setResult({ date: today, items: Array.isArray(items) ? items : [], error: false }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ date: today, items: [], error: true });
      });
    return () => controller.abort();
  }, [today]);

  const isLoading = !today || result?.date !== today;
  const hasError = !isLoading && result?.error;
  const ahead = !isLoading && result && now ? stillAhead(result.items, now.minutes) : [];
  const groups = groupByTime(ahead);
  const sorted = groups.flatMap((g) => g.items);
  const shown = sorted.slice(0, MAX_ITEMS);
  const rest = sorted.length - shown.length;
  const lastTime = groups.at(-1)?.time;

  let answer = "";
  if (!isLoading && !hasError && now) {
    if (!groups.length) {
      answer = result && result.items.length ? "As missas de hoje já terminaram." : "Não há missa cadastrada para hoje.";
    } else {
      const first = groups[0];
      const churches = new Set(first.items.map((i) => i.church.id)).size;
      const where = churches === 1 ? atChurch(first.items[0].church.name) : `em ${churches} igrejas`;
      const diff = first.minutes - now.minutes;
      answer =
        diff <= 0
          ? `A missa das ${displayTime(first.time)} está começando ${where}.`
          : `A próxima é às ${displayTime(first.time)}, ${diff < 180 ? `${untilText(diff)}, ` : ""}${where}.`;
    }
  }

  const weekday = now ? DAY_NAMES[now.dayOfWeek] : "";
  const dateText = now ? `${weekday[0].toUpperCase()}${weekday.slice(1)}, ${longDate(now.date, false)}` : "";

  return (
    <>
      <div className="flex min-h-[78svh] flex-col justify-end px-5 pb-28 pt-28 lg:min-h-0 lg:px-0 lg:pb-0 lg:pt-0">
        <h1
          id="titulo-inicio"
          className="max-w-[13ch] text-[2.5rem] italic leading-[1.08] text-white [text-shadow:0_2px_18px_rgba(0,0,0,.45)] sm:text-[3.2rem] lg:text-[4rem]"
        >
          Onde tem missa hoje em Londrina
        </h1>
        <p
          className="mt-3 min-h-[3.4rem] max-w-[34ch] text-[1.15rem] leading-snug text-white [text-shadow:0_1px_10px_rgba(0,0,0,.6)] lg:text-[1.3rem]"
          aria-live="polite"
        >
          {answer}
        </p>
      </div>

      <aside
        aria-labelledby="hoje-titulo"
        className="relative z-10 mx-3.5 -mt-24 overflow-hidden rounded-md bg-white text-foreground shadow-[0_18px_50px_rgba(0,0,0,.35)] lg:m-0 lg:w-[400px] lg:shrink-0"
      >
        <header className="border-b border-border px-5 pb-2.5 pt-4">
          <h2 id="hoje-titulo" className="text-[1.5rem] italic leading-tight text-rubric">
            Missas de hoje
          </h2>
          <p className="text-[0.98rem] text-muted-foreground">{dateText || " "}</p>
        </header>

        <div className="px-5 py-1.5" aria-busy={isLoading}>
          {isLoading ? (
            <ul aria-label="Carregando as missas de hoje">
              {[0, 1, 2].map((i) => (
                <li key={i} className="grid grid-cols-[4.2rem_1fr] gap-2.5 border-b border-border py-3 last:border-0">
                  <span className="h-5 w-12 rounded bg-muted" />
                  <span className="space-y-1.5">
                    <span className="block h-4 w-3/4 rounded bg-muted" />
                    <span className="block h-3 w-1/3 rounded bg-muted" />
                  </span>
                </li>
              ))}
            </ul>
          ) : hasError ? (
            <p className="py-4 text-muted-foreground">Não foi possível carregar os horários agora.</p>
          ) : !shown.length ? (
            <p className="py-4 text-muted-foreground">Veja os horários de amanhã na lista abaixo.</p>
          ) : (
            <ol>
              {shown.map((item) => (
                <li key={item.id} className="border-b border-border last:border-0">
                  <button
                    type="button"
                    onClick={() => setSelected(item.church)}
                    className="group grid w-full grid-cols-[4.2rem_1fr] gap-2.5 py-2.5 text-left"
                  >
                    <span className="horas text-[1.15rem] font-bold text-rubric">{displayTime(item.startsAt)}</span>
                    <span className="font-semibold leading-tight group-hover:underline group-hover:decoration-gold group-hover:underline-offset-[3px]">
                      {shortChurchName(item.church.name)}
                      <span className="block text-[0.95rem] font-normal text-muted-foreground">
                        {item.church.neighborhood}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
              {rest > 0 && (
                <li className="grid grid-cols-[4.2rem_1fr] gap-2.5 py-2.5 text-[0.95rem] text-muted-foreground">
                  <span />
                  <span>
                    e mais {rest} até as {displayTime(lastTime!)}
                  </span>
                </li>
              )}
            </ol>
          )}
        </div>

        <div className="px-5 pb-5 pt-2">
          <a
            href="#missas"
            className="block rounded bg-rubric py-3.5 text-center font-bold text-white transition-colors hover:bg-[#741219]"
          >
            Ver todos os horários de hoje
          </a>
        </div>
      </aside>

      {selected && <ChurchDetailModal church={selected} onClose={() => setSelected(null)} />}
    </>
  );
};

export default CapaHoje;
