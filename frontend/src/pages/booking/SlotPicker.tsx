import type { UseQueryResult } from "@tanstack/react-query";
import type { Slot } from "../../api/types";
import { EmptyState, ErrorState, Skeleton } from "../../components/ui/States";
import { cn } from "../../lib/cn";

type Props = {
  query: UseQueryResult<Slot[]>;
  selected: string | null;
  onSelect: (start: string) => void;
};

export function SlotPicker({ query, selected, onSelect }: Props) {
  if (query.isPending) {
    return (
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-11 w-full" />
        ))}
      </div>
    );
  }

  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />;

  if (query.data.length === 0) {
    return (
      <EmptyState
        title="Bugün müsait saat yok"
        description="Başka bir gün seçebilirsin."
      />
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2">
      {query.data.map((slot) => (
        <button
          key={slot.start}
          type="button"
          aria-pressed={slot.start === selected}
          onClick={() => onSelect(slot.start)}
          className={cn(
            "min-h-11 rounded-control border text-base font-medium tabular-nums",
            slot.start === selected
              ? "border-ink bg-ink text-paper"
              : "border-line bg-surface hover:border-cobalt",
          )}
        >
          {slot.localStart}
        </button>
      ))}
    </div>
  );
}
