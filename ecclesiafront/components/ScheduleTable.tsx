import { DAY_NAMES, groupByDay } from "@/lib/schedule";
import { displayTime } from "@/lib/time";
import type { Schedule } from "@/services/schedule/types";

interface ScheduleTableProps {
  title: string;
  items: Schedule[];
  isLoading?: boolean;
  emptyText: string;
  /** Dia da semana de hoje (0 = domingo), para marcar a linha. */
  today?: number;
}

const range = (s: Schedule) => (s.endsAt ? `${displayTime(s.startsAt)} às ${displayTime(s.endsAt)}` : displayTime(s.startsAt));

/** Horários semanais de um tipo, de domingo a sábado, de domingo a sábado. */
const ScheduleTable = ({ title, items, isLoading = false, emptyText, today }: ScheduleTableProps) => {
  const groups = groupByDay(items);

  return (
    <section>
      <h3 className="font-serif text-[1.45rem] leading-tight text-rubric">{title}</h3>

      {isLoading ? (
        <div className="mt-2 space-y-3" aria-busy="true" aria-label="Carregando horários">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-4 border-t border-border pt-3">
              <div className="h-5 w-24 rounded bg-muted" />
              <div className="h-5 w-32 rounded bg-muted" />
            </div>
          ))}
        </div>
      ) : groups.length === 0 ? (
        <p className="mt-1 text-muted-foreground">{emptyText}</p>
      ) : (
        <dl className="mt-2">
          {groups.map(({ day, items: dayItems }) => {
            const isToday = day === today;
            return (
              <div key={day} className="grid grid-cols-[8.75rem_1fr] gap-3 border-t border-border py-2.5">
                <dt className={isToday ? "font-semibold text-rubric" : "text-muted-foreground"}>
                  {DAY_NAMES[day].split("-")[0]}
                  {isToday ? ", hoje" : ""}
                </dt>
                <dd className="m-0 space-y-1">
                  <span className="flex flex-wrap gap-x-5 gap-y-1">
                    {dayItems.map((item) => {
                      const note = [item.title, item.additionalInformation].filter(Boolean).join(". ");
                      return (
                        <span key={item.id} className="inline-flex flex-wrap items-baseline gap-x-1.5">
                          <span className="horas text-[1.15rem] font-semibold">{range(item)}</span>
                          {note && <span className="text-[0.95rem] text-muted-foreground">({note})</span>}
                        </span>
                      );
                    })}
                  </span>
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
};

export default ScheduleTable;
