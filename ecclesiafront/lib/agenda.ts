import { toMinutes } from "@/lib/time";
import type { AgendaItem } from "@/services/schedule/types";

/** Fim em minutos; se passa da meia-noite (23:00–01:00), conta como o dia seguinte. */
export const endMinutes = (item: AgendaItem): number | null => {
  if (!item.endsAt) return null;
  const start = toMinutes(item.startsAt);
  const end = toMinutes(item.endsAt);
  return end <= start ? end + 24 * 60 : end;
};

/** Sem hora de fim (missa), o horário segue na lista como "agora" por 15 min. */
export const GRACE_MINUTES = 15;
export const visibleUntil = (item: AgendaItem): number =>
  endMinutes(item) ?? toMinutes(item.startsAt) + GRACE_MINUTES;

/** Só o que ainda não terminou, contando a partir de agora (em minutos do dia). */
export const stillAhead = (items: AgendaItem[], nowMinutes: number): AgendaItem[] =>
  items.filter((item) => toMinutes(item.startsAt) >= nowMinutes || visibleUntil(item) > nowMinutes);

/** "daqui a 25 minutos", "daqui a 1h25". */
export function untilText(minutes: number, short = false): string {
  if (minutes < 60) return `daqui a ${minutes} ${short ? "min" : "minutos"}`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `daqui a ${h}h${m ? String(m).padStart(2, "0") : ""}`;
}

/** "na Paróquia X", "no Santuário Y". */
export function atChurch(name: string): string {
  return /^(santu[aá]rio|mosteiro|convento)/i.test(name) ? `no ${name}` : `na ${name}`;
}

/** Nome curto para listas apertadas: "Paróquia Nossa Senhora X" vira "Nossa Senhora X". */
export function shortChurchName(name: string): string {
  return name.replace(/^Paróquia (?=[A-ZÁÉÍÓÚÂÊÔÃÕ])/, "");
}

export interface TimeGroup {
  time: string;
  minutes: number;
  items: AgendaItem[];
}

export function groupByTime(items: AgendaItem[]): TimeGroup[] {
  const map = new Map<string, AgendaItem[]>();
  [...items]
    .sort((a, b) => toMinutes(a.startsAt) - toMinutes(b.startsAt) || a.church.name.localeCompare(b.church.name, "pt"))
    .forEach((item) => {
      const key = item.startsAt.slice(0, 5);
      map.set(key, [...(map.get(key) ?? []), item]);
    });
  return [...map.entries()].map(([time, list]) => ({ time, minutes: toMinutes(time), items: list }));
}
