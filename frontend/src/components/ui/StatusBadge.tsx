import { cn } from "../../lib/cn";

export type AppointmentStatus = "CONFIRMED" | "PENDING_PAYMENT" | "CANCELLED";

const config: Record<
  AppointmentStatus,
  { label: string; classes: string; dot: string }
> = {
  CONFIRMED: {
    label: "Onaylandı",
    classes: "bg-mint-soft text-ink",
    dot: "bg-mint-deep",
  },
  PENDING_PAYMENT: {
    label: "Ödeme bekliyor",
    classes: "bg-saffron-soft text-ink",
    dot: "bg-saffron",
  },
  CANCELLED: {
    label: "İptal edildi",
    classes: "bg-rose-soft text-ink",
    dot: "bg-rose",
  },
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const { label, classes, dot } = config[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        classes,
      )}
    >
      <span className={cn("size-2 rounded-full", dot)} aria-hidden="true" />
      {label}
    </span>
  );
}
