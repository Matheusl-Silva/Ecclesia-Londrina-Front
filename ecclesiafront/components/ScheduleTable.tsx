import { DAY_NAMES, formatRange, groupByDay } from "@/lib/schedule";
import type { Schedule } from "@/services/schedule/types";
import type { LucideIcon } from "lucide-react";

interface ScheduleTableProps {
  title: string;
  icon: LucideIcon;
  items: Schedule[];
  isLoading?: boolean;
  emptyText: string;
}

/** Horários semanais de um tipo, agrupados de domingo a sábado. */
const ScheduleTable = ({ title, icon: Icon, items, isLoading = false, emptyText }: ScheduleTableProps) => {
  const groups = groupByDay(items);

  return (
    <section className="rounded-xl border border-border/70 bg-card shadow-sm">
      <h3 className="flex items-center gap-2 border-b border-border/60 px-4 py-3 font-sans text-base font-semibold text-primary">
        <Icon className="h-5 w-5 text-gold-dark" aria-hidden />
        {title}
      </h3>

      {isLoading ? (
        <div className="space-y-3 px-4 py-4" aria-busy="true" aria-label="Carregando horários">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-5 w-28 animate-pulse rounded bg-muted" />
              <div className="h-5 w-40 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      ) : groups.length === 0 ? (
        <p className="px-4 py-4 text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <dl className="divide-y divide-border/50">
          {groups.map(({ day, items: dayItems }) => (
            <div key={day} className="grid gap-1.5 px-4 py-3 sm:grid-cols-[9.5rem_1fr] sm:gap-4">
              <dt className="text-sm font-medium text-foreground sm:pt-0.5">{DAY_NAMES[day]}</dt>
              <dd className="flex flex-wrap gap-x-4 gap-y-1.5">
                {dayItems.map((item) => {
                  const note = [item.title, item.additionalInformation].filter(Boolean).join(" · ");
                  return (
                    <span key={item.id} className="inline-flex flex-wrap items-baseline gap-x-1.5">
                      <span className="font-semibold tabular-nums text-primary">
                        {formatRange(item.startsAt, item.endsAt)}
                      </span>
                      {note && <span className="text-sm text-muted-foreground">{note}</span>}
                    </span>
                  );
                })}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
};

export default ScheduleTable;
