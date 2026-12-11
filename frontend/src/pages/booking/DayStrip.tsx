import { cn } from "../../lib/cn";
import { weekdayShort } from "../../lib/date";

type Props = {
  days: string[];
  selected: string;
  onSelect: (day: string) => void;
};

export function DayStrip({ days, selected, onSelect }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="Gün"
      className="-mx-5 flex snap-x gap-2 overflow-x-auto px-5 pb-1"
    >
      {days.map((day, index) => {
        const isSelected = day === selected;

        return (
          <button
            key={day}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onSelect(day)}
            className={cn(
              "flex min-h-16 w-14 shrink-0 snap-start flex-col items-center justify-center rounded-control border",
              isSelected
                ? "border-ink bg-ink text-paper"
                : "border-line bg-surface",
            )}
          >
            <span className="text-xs">
              {index === 0 ? "Bugün" : weekdayShort(day)}
            </span>
            <span className="text-lg font-semibold tabular-nums">
              {Number(day.slice(8))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
