import { useState } from "react";
import { useSaveWorkingHours, useWorkingHours } from "../../api/queries";
import type { WorkingHour } from "../../api/types";
import { Button } from "../../components/ui/Button";
import { ErrorState, Skeleton } from "../../components/ui/States";
import { cn } from "../../lib/cn";
import { parseApiError } from "../../lib/errors";

const DAYS = [
  [1, "Pazartesi"],
  [2, "Salı"],
  [3, "Çarşamba"],
  [4, "Perşembe"],
  [5, "Cuma"],
  [6, "Cumartesi"],
  [7, "Pazar"],
] as const;

type Interval = { start: string; end: string };
type Week = Record<number, Interval[]>;

const DEFAULT_INTERVAL: Interval = { start: "09:00", end: "18:00" };

function toWeek(hours: WorkingHour[]): Week {
  const week: Week = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] };
  for (const hour of hours) {
    week[hour.dayOfWeek].push({ start: hour.start, end: hour.end });
  }
  return week;
}

function toHours(week: Week): WorkingHour[] {
  return DAYS.flatMap(([day]) =>
    week[day].map((interval) => ({ dayOfWeek: day, ...interval })),
  );
}

function validate(week: Week): string | null {
  for (const [day, label] of DAYS) {
    const sorted = [...week[day]].sort((a, b) =>
      a.start.localeCompare(b.start),
    );

    for (let index = 0; index < sorted.length; index++) {
      if (sorted[index].start >= sorted[index].end) {
        return `${label}: bitiş saati başlangıçtan sonra olmalı.`;
      }
      if (index > 0 && sorted[index].start < sorted[index - 1].end) {
        return `${label}: saat aralıkları çakışıyor.`;
      }
    }
  }
  return null;
}

function Switch(props: {
  checked: boolean;
  label: string;
  onChange: (on: boolean) => void;
}) {
  const { checked, label, onChange } = props;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-8 w-14 shrink-0 rounded-full transition-colors before:absolute before:-inset-2 before:content-['']",
        checked ? "bg-cobalt" : "bg-line",
      )}
    >
      <span
        className={cn(
          "absolute top-1 size-6 rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-7" : "translate-x-1",
        )}
      />
    </button>
  );
}

function TimeInput(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      type="time"
      aria-label={props.label}
      value={props.value}
      onChange={(event) => props.onChange(event.target.value)}
      className="min-h-11 min-w-0 flex-1 rounded-control border border-line bg-surface px-3 text-base tabular-nums focus:border-cobalt"
    />
  );
}

type EditorProps = { initial: Week; businessId: string; memberId: string };

function WeekEditor({ initial, businessId, memberId }: EditorProps) {
  const save = useSaveWorkingHours(businessId, memberId);
  const [week, setWeek] = useState<Week>(initial);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<boolean>(false);

  const isEmpty = DAYS.every(([day]) => week[day].length === 0);

  function update(next: Week) {
    setWeek(next);
    setSaved(false);
    setError(null);
  }

  function copyMondayToWeekdays() {
    const copy = () => week[1].map((interval) => ({ ...interval }));
    update({ ...week, 2: copy(), 3: copy(), 4: copy(), 5: copy() });
  }

  async function onSave() {
    const problem = validate(week);
    if (problem) {
      setError(problem);
      return;
    }

    try {
      await save.mutateAsync(toHours(week));
      setSaved(true);
    } catch (err) {
      setError(parseApiError(err).message);
    }
  }

  return (
    <div>
      {isEmpty && (
        <p className="mb-4 rounded-control bg-saffron-soft px-4 py-3 text-sm">
          Henüz çalışma saati yok. Program girilmedikçe müşteriler bu kişiden
          randevu alamaz.
        </p>
      )}

      <ul className="divide-y divide-line border-y border-line">
        {DAYS.map(([day, label]) => {
          const intervals = week[day];

          return (
            <li key={day} className="py-3">
              <div className="flex min-h-11 items-center justify-between">
                <span className="font-semibold">{label}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted">
                    {intervals.length > 0 ? "Açık" : "Kapalı"}
                  </span>
                  <Switch
                    checked={intervals.length > 0}
                    label={`${label} açık`}
                    onChange={(on) =>
                      update({
                        ...week,
                        [day]: on ? [{ ...DEFAULT_INTERVAL }] : [],
                      })
                    }
                  />
                </div>
              </div>

              {intervals.length > 0 && (
                <div className="mt-2 space-y-2">
                  {intervals.map((interval, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <TimeInput
                        label={`${label} başlangıç`}
                        value={interval.start}
                        onChange={(value) =>
                          update({
                            ...week,
                            [day]: intervals.map((item, i) =>
                              i === index ? { ...item, start: value } : item,
                            ),
                          })
                        }
                      />
                      <span className="text-muted">–</span>
                      <TimeInput
                        label={`${label} bitiş`}
                        value={interval.end}
                        onChange={(value) =>
                          update({
                            ...week,
                            [day]: intervals.map((item, i) =>
                              i === index ? { ...item, end: value } : item,
                            ),
                          })
                        }
                      />
                      <button
                        type="button"
                        aria-label={`${label} aralığını sil`}
                        onClick={() =>
                          update({
                            ...week,
                            [day]: intervals.filter((_, i) => i !== index),
                          })
                        }
                        className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-line/60"
                      >
                        ✕
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    className="text-sm font-semibold text-cobalt"
                    onClick={() =>
                      update({
                        ...week,
                        [day]: [
                          ...intervals,
                          {
                            start: intervals.at(-1)?.end ?? "09:00",
                            end: "18:00",
                          },
                        ],
                      })
                    }
                  >
                    + Aralık ekle (öğle arası için)
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {week[1].length > 0 && (
        <Button
          variant="ghost"
          className="mt-3 px-0"
          onClick={copyMondayToWeekdays}
        >
          Pazartesi saatlerini hafta içine kopyala
        </Button>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-deep">
          {error}
        </p>
      )}

      <Button
        className="mt-4 w-full"
        loading={save.isPending}
        onClick={() => void onSave()}
      >
        Programı kaydet
      </Button>
      {saved && (
        <p className="mt-2 text-center text-sm text-mint-deep">Kaydedildi.</p>
      )}
    </div>
  );
}

export function WeeklyHours({
  businessId,
  memberId,
}: {
  businessId: string;
  memberId: string;
}) {
  const hours = useWorkingHours(businessId, memberId);
  if (hours.isPending) return <Skeleton className="h-72 w-full" />;
  if (hours.isError) return <ErrorState onRetry={() => void hours.refetch()} />;
  return (
    <WeekEditor
      initial={toWeek(hours.data)}
      businessId={businessId}
      memberId={memberId}
    />
  );
}
