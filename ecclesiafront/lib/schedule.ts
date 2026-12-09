import type { Schedule } from "@/services/schedule/types";
import { shortTime, toMinutes } from "@/lib/time";

export const DAY_NAMES = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

export const DAY_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

/** Tipos que aparecem no site. */
export type PublicType = "mass" | "confession" | "adoration";

export const PUBLIC_TYPES: { value: PublicType; label: string; plural: string; none: string }[] = [
  { value: "mass", label: "Missa", plural: "Missas", none: "Nenhuma missa" },
  { value: "confession", label: "Confissão", plural: "Confissões", none: "Nenhuma confissão" },
  { value: "adoration", label: "Adoração", plural: "Adoração", none: "Nenhuma adoração" },
];

export const TYPE_LABELS: Record<string, string> = {
  mass: "Missa",
  confession: "Confissão",
  adoration: "Adoração",
  celebration: "Celebração",
  wedding: "Casamento",
  event: "Evento",
  catechism: "Catequese",
  office_hours: "Secretaria",
  other: "Outro",
  party: "Festa",
};

export const typeLabel = (type: string) => TYPE_LABELS[type] ?? "Outro";

/** "15:00–17:00" ou só "19:30". */
export function formatRange(startsAt: string, endsAt?: string | null): string {
  const start = shortTime(startsAt);
  const end = shortTime(endsAt);
  return end && end !== start ? `${start}–${end}` : start;
}

export function sortByTime<T extends Pick<Schedule, "startsAt">>(items: T[]): T[] {
  return [...items].sort((a, b) => toMinutes(a.startsAt) - toMinutes(b.startsAt));
}

/** Horários semanais agrupados de domingo a sábado (só os dias que têm horário). */
export function groupByDay<T extends Pick<Schedule, "dayOfWeek" | "startsAt">>(
  items: T[],
): { day: number; items: T[] }[] {
  return [0, 1, 2, 3, 4, 5, 6]
    .map((day) => ({ day, items: sortByTime(items.filter((i) => Number(i.dayOfWeek) === day)) }))
    .filter((group) => group.items.length > 0);
}

/** Horário de um dia só (Natal, Semana Santa): não recorrente e com data. */
export const isSpecialDate = (s: Pick<Schedule, "isRecurring" | "date">) =>
  s.isRecurring === false && !!s.date;
