"use client";

import ScheduleTable from "@/components/ScheduleTable";
import { Dialog, DialogCloseButton } from "@/components/ui/dialog";
import { DAY_NAMES, isSpecialDate, sortByTime } from "@/lib/schedule";
import { brasiliaNow, displayTime, longDate } from "@/lib/time";
import { callApi } from "@/services/restClient";
import * as ChurchApi from "@/services/church/api";
import type { Church, ChurchSummary } from "@/services/church/types";
import * as ScheduleApi from "@/services/schedule/api";
import type { Schedule } from "@/services/schedule/types";
import { useEffect, useState } from "react";

interface ChurchDetailModalProps {
  church: ChurchSummary;
  onClose: () => void;
}

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; schedules: Schedule[]; church: ChurchSummary; today: string; weekday: number };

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
        const now = brasiliaNow(Date.now());
        setState({
          status: "ready",
          schedules,
          church: { ...church, ...(details?.[0] ?? {}) },
          today: now.date,
          weekday: now.dayOfWeek,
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
  const weekday = state.status === "ready" ? state.weekday : undefined;

  const weekly = schedules.filter((s) => !isSpecialDate(s));
  const special = sortByTime(schedules.filter((s) => isSpecialDate(s) && (s.date ?? "") >= today)).sort((a, b) =>
    (a.date ?? "").localeCompare(b.date ?? ""),
  );
  const ofType = (type: string) => weekly.filter((s) => s.type === type);

  const directions = mapsUrl(info);
  const tel = phoneHref(info.phone);
  const titleId = `paroquia-${church.id}-titulo`;
  const address = info.street
    ? `${info.street}${info.number ? `, ${info.number}` : ""}${info.complement ? ` (${info.complement})` : ""}, ${[info.neighborhood, info.city].filter(Boolean).join(", ")}`
    : null;

  return (
    <Dialog onClose={onClose} labelledBy={titleId} fullScreenOnMobile className="publico sm:max-w-3xl">
      <div className="flex shrink-0 justify-end border-b border-border px-3 py-1.5 sm:absolute sm:right-2 sm:top-2 sm:z-10 sm:border-0 sm:p-0">
        <DialogCloseButton onClose={onClose} />
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto max-w-3xl">
          <div className="px-5 pb-6 pt-4 sm:px-9 sm:pt-9">
            <h2 id={titleId} className="pr-8 text-[1.9rem] leading-[1.15] sm:text-[2.3rem]">
              {info.name}
            </h2>
            {address ? (
              <p className="mt-1 text-[1.0625rem] text-muted-foreground">{address}</p>
            ) : (
              <div className="mt-2 h-5 w-2/3 rounded bg-muted" />
            )}

            <div className="mt-4 flex flex-wrap gap-2.5">
              {tel && (
                <a
                  href={tel}
                  className="inline-flex min-h-12 items-center rounded bg-rubric px-5 font-semibold text-white hover:bg-[#741219]"
                >
                  Ligar: {info.phone}
                </a>
              )}
              {directions && (
                <a
                  href={directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center rounded border border-foreground px-5 font-semibold hover:bg-accent"
                >
                  Como chegar
                  <span className="sr-only"> (abre o Google Maps em nova aba)</span>
                </a>
              )}
            </div>
            {info.email && (
              <p className="mt-3 text-base">
                <a href={`mailto:${info.email}`} className="inline-flex min-h-11 items-center break-all underline decoration-border underline-offset-4 hover:decoration-gold">
                  {info.email}
                </a>
              </p>
            )}

            {state.status === "error" ? (
              <div className="mt-8">
                <p>Não foi possível carregar os horários agora.</p>
                <button
                  type="button"
                  onClick={() => {
                    setState({ status: "loading" });
                    setAttempt((n) => n + 1);
                  }}
                  className="mt-3 inline-flex min-h-12 items-center rounded border border-foreground px-5 hover:bg-accent"
                >
                  Tentar de novo
                </button>
              </div>
            ) : (
              <div className="mt-8 space-y-8">
                {special.length > 0 && (
                  <section>
                    <h3 className="text-[1.45rem] leading-tight text-rubric">Datas especiais</h3>
                    <ul className="mt-2">
                      {special.map((s) => (
                        <li key={s.id} className="grid grid-cols-[7rem_1fr] gap-3 border-t border-border py-2.5">
                          <span className="text-muted-foreground">
                            {longDate(s.date!, false)}
                            <span className="block text-sm">{DAY_NAMES[s.dayOfWeek].split("-")[0].toLowerCase()}</span>
                          </span>
                          <span>
                            <span className="text-[1.25rem]">
                              {displayTime(s.startsAt)}
                              {s.endsAt ? ` às ${displayTime(s.endsAt)}` : ""}
                            </span>
                            {(s.title || s.additionalInformation) && (
                              <span className="block text-[0.95rem] text-muted-foreground">
                                {[s.title, s.additionalInformation].filter(Boolean).join(". ")}
                              </span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                <ScheduleTable
                  title="Missas"
                  items={ofType("mass")}
                  isLoading={isLoading}
                  today={weekday}
                  emptyText="Nenhuma missa cadastrada."
                />
                <ScheduleTable
                  title="Confissões"
                  items={ofType("confession")}
                  isLoading={isLoading}
                  today={weekday}
                  emptyText="Nenhum horário de confissão cadastrado."
                />
                <ScheduleTable
                  title="Adoração ao Santíssimo"
                  items={ofType("adoration")}
                  isLoading={isLoading}
                  today={weekday}
                  emptyText="Nenhum horário de adoração cadastrado."
                />
                <p className="text-[0.95rem] text-muted-foreground">
                  Horários informados pela paróquia. Em feriados e datas especiais, confirme com a secretaria.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default ChurchDetailModal;
