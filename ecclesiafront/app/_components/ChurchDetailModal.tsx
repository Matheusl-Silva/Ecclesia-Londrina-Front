"use client";

import ScheduleTable from "@/components/ScheduleTable";
import { Dialog, DialogCloseButton } from "@/components/ui/dialog";
import { DAY_NAMES, formatRange, isSpecialDate, sortByTime } from "@/lib/schedule";
import { brasiliaNow, shortDate } from "@/lib/time";
import { callApi } from "@/services/restClient";
import * as ChurchApi from "@/services/church/api";
import type { Church, ChurchSummary } from "@/services/church/types";
import * as ScheduleApi from "@/services/schedule/api";
import type { Schedule } from "@/services/schedule/types";
import { CalendarDays, Church as ChurchIcon, HandHeart, Mail, MapPin, Navigation, Phone, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { ChurchLogo } from "./ChurchLogo";

interface ChurchDetailModalProps {
  church: ChurchSummary;
  onClose: () => void;
}

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; schedules: Schedule[]; church: ChurchSummary; today: string };

export function mapsUrl(church: ChurchSummary): string | null {
  if (!church.street) return null;
  const address = [
    [church.street, church.number].filter(Boolean).join(", "),
    church.neighborhood,
    church.city || "Londrina",
    "PR",
  ]
    .filter(Boolean)
    .join(" - ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export function phoneHref(phone?: string | null): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length < 8) return null;
  return digits.length >= 10 ? `tel:+55${digits}` : `tel:${digits}`;
}

const ChurchDetailModal = ({ church, onClose }: ChurchDetailModalProps) => {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const needsDetails = !church.email || !church.street;

    const load = async () => {
      try {
        const [schedules, details] = await Promise.all([
          callApi<Schedule[]>(() =>
            ScheduleApi.getSchedules(church.id, { isActive: true }, { signal: controller.signal }),
          ),
          needsDetails
            ? callApi<Church[]>(() => ChurchApi.searchChurches({ id: church.id }, { signal: controller.signal }))
            : Promise.resolve(null),
        ]);
        setState({
          status: "ready",
          schedules,
          church: { ...church, ...(details?.[0] ?? {}) },
          today: brasiliaNow(Date.now()).date,
        });
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    };

    load();
    return () => controller.abort();
  }, [church, attempt]);

  const info = state.status === "ready" ? state.church : church;
  const schedules = state.status === "ready" ? state.schedules : [];
  const isLoading = state.status === "loading";
  const today = state.status === "ready" ? state.today : "";

  const weekly = schedules.filter((s) => !isSpecialDate(s));
  const special = sortByTime(schedules.filter((s) => isSpecialDate(s) && (s.date ?? "") >= today)).sort((a, b) =>
    (a.date ?? "").localeCompare(b.date ?? ""),
  );
  const ofType = (type: string) => weekly.filter((s) => s.type === type);

  const directions = mapsUrl(info);
  const tel = phoneHref(info.phone);
  const titleId = `paroquia-${church.id}-titulo`;

  return (
    <Dialog onClose={onClose} labelledBy={titleId} fullScreenOnMobile className="sm:max-w-4xl">
      <header className="relative flex shrink-0 items-start gap-4 bg-gradient-to-br from-primary to-[#152f80] px-5 pb-5 pt-5 text-primary-foreground sm:px-8 sm:pt-7">
        <ChurchLogo logoUrl={info.logoUrl} name={info.name} className="h-14 w-14 sm:h-16 sm:w-16" />
        <div className="min-w-0 flex-1 pr-10">
          {info.neighborhood && (
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-gold-light">
              {info.neighborhood}
            </p>
          )}
          <h2 id={titleId} className="font-serif text-2xl font-semibold leading-tight sm:text-3xl">
            {info.name}
          </h2>
        </div>
        <DialogCloseButton
          onClose={onClose}
          className="absolute right-3 top-3 text-white/90 hover:bg-white/15 hover:text-white"
        />
      </header>

      <div className="flex-1 overflow-y-auto overscroll-contain bg-background px-4 py-5 sm:px-8 sm:py-7">
        {state.status === "error" ? (
          <div className="rounded-xl border border-border bg-card px-5 py-8 text-center">
            <p className="text-foreground">Não foi possível carregar os horários agora.</p>
            <button
              type="button"
              onClick={() => {
                setState({ status: "loading" });
                setAttempt((n) => n + 1);
              }}
              className="mt-4 inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Tentar de novo
            </button>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_300px] lg:gap-8">
            <aside className="space-y-4 lg:order-last">
              <div className="rounded-xl border border-border/70 bg-card p-5 shadow-sm">
                <h3 className="mb-4 font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Endereço e contato
                </h3>
                {info.street ? (
                  <p className="flex gap-3 text-sm leading-relaxed text-foreground">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" aria-hidden />
                    <span>
                      {info.street}
                      {info.number ? `, ${info.number}` : ""}
                      {info.complement ? ` (${info.complement})` : ""}
                      <br />
                      {[info.neighborhood, info.city].filter(Boolean).join(", ")}
                      {info.postalCode && <span className="whitespace-nowrap"> · CEP {info.postalCode}</span>}
                    </span>
                  </p>
                ) : (
                  <div className="h-10 animate-pulse rounded bg-muted" />
                )}

                {directions && (
                  <a
                    href={directions}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    <Navigation className="h-4 w-4" aria-hidden />
                    Como chegar
                    <span className="sr-only">(abre o Google Maps em nova aba)</span>
                  </a>
                )}

                <ul className="mt-4 space-y-1 border-t border-border/60 pt-3">
                  {info.phone && (
                    <li>
                      <a
                        href={tel ?? undefined}
                        className="flex min-h-11 items-center gap-3 rounded-md px-1 text-sm font-medium text-primary hover:bg-accent"
                      >
                        <Phone className="h-5 w-5 shrink-0 text-gold-dark" aria-hidden />
                        <span>
                          <span className="sr-only">Ligar para </span>
                          {info.phone}
                        </span>
                      </a>
                    </li>
                  )}
                  {info.email && (
                    <li>
                      <a
                        href={`mailto:${info.email}`}
                        className="flex min-h-11 items-center gap-3 rounded-md px-1 py-2 text-sm font-medium text-primary hover:bg-accent"
                      >
                        <Mail className="h-5 w-5 shrink-0 text-gold-dark" aria-hidden />
                        <span className="min-w-0 break-all">{info.email}</span>
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            </aside>

            <div className="space-y-5">
              {special.length > 0 && (
                <section className="rounded-xl border border-gold/60 bg-[#fffaeb] shadow-sm">
                  <h3 className="flex items-center gap-2 border-b border-gold/40 px-4 py-3 font-sans text-base font-semibold text-primary">
                    <CalendarDays className="h-5 w-5 text-gold-dark" aria-hidden />
                    Datas especiais
                  </h3>
                  <ul className="divide-y divide-gold/30">
                    {special.map((s) => (
                      <li key={s.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-3">
                        <span className="text-sm font-medium text-foreground">
                          {shortDate(s.date!)} ({DAY_NAMES[s.dayOfWeek].split("-")[0].toLowerCase()})
                        </span>
                        <span className="font-semibold tabular-nums text-primary">{formatRange(s.startsAt, s.endsAt)}</span>
                        <span className="text-sm text-muted-foreground">
                          {[s.title, s.additionalInformation].filter(Boolean).join(" · ")}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <ScheduleTable
                title="Missas"
                icon={ChurchIcon}
                items={ofType("mass")}
                isLoading={isLoading}
                emptyText="Nenhuma missa cadastrada."
              />
              <ScheduleTable
                title="Confissões"
                icon={HandHeart}
                items={ofType("confession")}
                isLoading={isLoading}
                emptyText="Nenhum horário de confissão cadastrado."
              />
              <ScheduleTable
                title="Adoração ao Santíssimo"
                icon={Sun}
                items={ofType("adoration")}
                isLoading={isLoading}
                emptyText="Nenhum horário de adoração cadastrado."
              />
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
};

export default ChurchDetailModal;
