/** Fuso de Londrina. Todo cálculo de "hoje" e "agora" usa este fuso, e não o do aparelho. */
export const TIME_ZONE = "America/Sao_Paulo";

export interface BrasiliaDay {
  /** AAAA-MM-DD */
  date: string;
  /** 0 = domingo ... 6 = sábado */
  dayOfWeek: number;
  /** Dia do mês */
  day: number;
}

export interface BrasiliaNow extends BrasiliaDay {
  /** Minutos desde a meia-noite, no horário de Brasília */
  minutes: number;
}

const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const pad = (n: number) => String(n).padStart(2, "0");

/** Data e hora de Brasília para um instante (milissegundos). */
export function brasiliaNow(timestamp: number): BrasiliaNow {
  const parts = Object.fromEntries(
    formatter.formatToParts(new Date(timestamp)).map((p) => [p.type, p.value]),
  );
  const year = Number(parts.year);
  const month = Number(parts.month);
  const day = Number(parts.day);
  return {
    date: `${year}-${pad(month)}-${pad(day)}`,
    dayOfWeek: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
    day,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

/** Soma dias a uma data AAAA-MM-DD (sem depender do fuso do aparelho). */
export function addDays(date: string, amount: number): BrasiliaDay {
  const [y, m, d] = date.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + amount));
  return {
    date: next.toISOString().slice(0, 10),
    dayOfWeek: next.getUTCDay(),
    day: next.getUTCDate(),
  };
}

/** "19:30" vira 1170. */
export function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** "19:30:00" ou "19:30" vira "19:30". */
export function shortTime(time: string | null | undefined): string {
  return time ? time.slice(0, 5) : "";
}

/** "2026-12-24" vira "24/12". */
export function shortDate(date: string): string {
  const [, m, d] = date.split("-");
  return `${d}/${m}`;
}

/** "19:30" vira "19h30"; "19:00" vira "19h". É o jeito de escrever hora nas páginas públicas. */
export function displayTime(time: string | null | undefined): string {
  if (!time) return "";
  const [h, m] = time.split(":");
  return `${Number(h)}h${m && m !== "00" ? m : ""}`;
}

/** Minutos como hora: 1085 vira "18h05". */
export function minutesToDisplay(minutes: number): string {
  return displayTime(`${Math.floor(minutes / 60)}:${pad(minutes % 60)}`);
}

const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

/** "2026-12-10" vira "10 de dezembro de 2026". */
export function longDate(date: string, withYear = true): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} de ${MESES[m - 1]}${withYear ? ` de ${y}` : ""}`;
}

/** Data e hora de agora, em Brasília (para páginas do servidor). */
export const brasiliaNowServer = (): BrasiliaNow => brasiliaNow(Date.now());
