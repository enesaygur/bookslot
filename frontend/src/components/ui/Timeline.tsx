import { cn } from "../../lib/cn";
import { StatusBadge, type AppointmentStatus } from "./StatusBadge";

export type TimelineItem = {
  id: string;
  start: string;
  end: string;
  title: string;
  subtitle: string;
  status: AppointmentStatus;
};

type Props = {
  startHour: number;
  endHour: number;
  items: TimelineItem[];
  onSelect?: (id: string) => void;
};

const PX_PER_MINUTE = 1.4;

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const blockStyles: Record<AppointmentStatus, string> = {
  CONFIRMED: "border-mint-deep bg-mint-soft",
  PENDING_PAYMENT: "border-saffron bg-saffron-soft",
  CANCELLED: "border-line bg-paper text-muted",
};

export function Timeline({ startHour, endHour, items, onSelect }: Props) {
  const hours = Array.from(
    { length: endHour - startHour + 1 },
    (_, i) => startHour + i,
  );
  const y = (minutes: number) => (minutes - startHour * 60) * PX_PER_MINUTE;
  const height = y(endHour * 60);

  return (
    <div className="my-3 flex">
      <div className="relative w-14 shrink-0" style={{ height }}>
        {hours.map((hour) => (
          <span
            key={hour}
            className="absolute right-3 -translate-y-1/2 text-xs tabular-nums text-muted"
            style={{ top: y(hour * 60) }}
          >
            {String(hour).padStart(2, "0")}:00
          </span>
        ))}
      </div>

      <div className="relative flex-1 border-l border-line" style={{ height }}>
        {hours.map((hour) => (
          <div
            key={hour}
            className="absolute inset-x-0 border-t border-line/70"
            style={{ top: y(hour * 60) }}
          />
        ))}

        {items.map((item) => {
          const start = toMinutes(item.start);
          const end = toMinutes(item.end);
          const duration = end - start;
          const cancelled = item.status === "CANCELLED";

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect?.(item.id)}
              className={cn(
                "absolute inset-x-2 overflow-hidden rounded-control border-l-4 px-3 text-left",
                duration < 45 ? "flex items-center" : "py-2",
                blockStyles[item.status],
              )}
              style={{
                top: y(start) + 1,
                height: duration * PX_PER_MINUTE - 2,
              }}
            >
              <span
                className={cn(
                  "truncate text-sm font-medium",
                  cancelled && "line-through",
                )}
              >
                {item.title}
                {duration < 45 && (
                  <span className="font-normal text-muted">
                    {" "}
                    · {item.subtitle}
                  </span>
                )}
              </span>
              {duration >= 45 && (
                <span className="truncate text-xs tabular-nums text-muted">
                  {item.start}–{item.end} · {item.subtitle}
                </span>
              )}
              {duration >= 60 && (
                <span className="mt-1.5 block">
                  <StatusBadge status={item.status} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
