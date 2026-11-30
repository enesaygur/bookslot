import { cn } from "../../lib/cn";

export type SlotState = "free" | "selected" | "held" | "taken";

const styles: Record<SlotState, string> = {
  free: "border-line bg-surface text-ink hover:border-cobalt",
  selected: "border-ink bg-ink text-paper",
  held: "border-saffron bg-saffron-soft text-ink",
  taken: "border-line bg-paper text-muted line-through",
};

type Props = { time: string; state: SlotState; onSelect?: () => void };

export function SlotButton({ time, state, onSelect }: Props) {
  const unavailable = state === "held" || state === "taken";

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={unavailable}
      aria-pressed={state === "selected"}
      className={cn(
        "min-h-11 rounded-full border px-4 text-sm font-medium tabular-nums transition-colors",
        "disabled:cursor-not-allowed",
        styles[state],
      )}
    >
      {time}
      {state === "held" && (
        <span className="sr-only"> (başkası için tutuluyor)</span>
      )}
      {state === "taken" && <span className="sr-only"> (dolu)</span>}
    </button>
  );
}
