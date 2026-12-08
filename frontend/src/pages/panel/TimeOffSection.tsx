import { useState, type FormEvent } from "react";
import { useAddTimeOff, useDeleteTimeOff, useTimeOff } from "../../api/queries";
import type { TimeOffConflict } from "../../api/types";
import { formatDateTime, shortDate, todayIn } from "../../lib/date";
import { parseApiError } from "../../lib/errors";
import { Field } from "../../components/ui/Field";
import { Button } from "../../components/ui/Button";
import { EmptyState, ErrorState, Skeleton } from "../../components/ui/States";

type Props = { businessId: string; memberId: string; timeZone: string };

export function TimeOffSection({ businessId, memberId, timeZone }: Props) {
  const list = useTimeOff(businessId, memberId);
  const add = useAddTimeOff(businessId, memberId);
  const remove = useDeleteTimeOff(businessId, memberId);

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<TimeOffConflict[]>([]);

  const today = todayIn(timeZone);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setConflicts([]);

    if (!start) {
      setError("Başlangıç tarihini seç.");
      return;
    }

    const last = end || start;
    if (last < start) {
      setError("Bitiş tarihi başlangıçtan önce olamaz.");
      return;
    }

    try {
      const result = await add.mutateAsync({
        startDate: start,
        endDate: last,
        reason: reason.trim() || undefined,
      });
      setConflicts(result.conflicts);
      setStart("");
      setEnd("");
      setReason("");
    } catch (err) {
      setError(parseApiError(err).message);
    }
  }
  const upcoming = (list.data ?? []).filter((item) => item.endDate >= today);

  return (
    <div>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Başlangıç"
            type="date"
            min={today}
            value={start}
            onChange={(event) => setStart(event.target.value)}
          />
          <Field
            label="Bitiş"
            type="date"
            min={start || today}
            value={end}
            hint="Tek gün ise boş bırak."
            onChange={(event) => setEnd(event.target.value)}
          />
        </div>
        <Field
          label="Not (isteğe bağlı)"
          placeholder="Yıllık izin"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />

        {error && (
          <p role="alert" className="text-sm text-rose-deep">
            {error}
          </p>
        )}

        <Button
          type="submit"
          variant="secondary"
          loading={add.isPending}
          className="w-full"
        >
          İzin ekle
        </Button>
      </form>
      {conflicts.length > 0 && (
        <div
          role="status"
          className="mt-4 rounded-control bg-saffron-soft px-4 py-3 text-sm"
        >
          <p className="font-semibold">
            Bu tarihlerde {conflicts.length} randevu zaten var. İzin kaydedildi
            ama randevular iptal edilmedi.
          </p>
          <ul className="mt-2 space-y-1">
            {conflicts.map((item) => (
              <li key={item.id} className="tabular-nums">
                {formatDateTime(item.startsAt, timeZone)} · {item.customerName}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-muted">
            Müşterilerle görüşüp “Bugün” sayfasından randevuları iptal
            edebilirsin.
          </p>
        </div>
      )}

      <div className="mt-6">
        {list.isPending ? (
          <Skeleton className="h-16 w-full" />
        ) : list.isError ? (
          <ErrorState onRetry={() => void list.refetch()} />
        ) : upcoming.length === 0 ? (
          <EmptyState title="Planlı izin yok" />
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {upcoming.map((item) => (
              <li
                key={item.id}
                className="flex min-h-16 items-center justify-between gap-3 py-3"
              >
                <span className="min-w-0">
                  <span className="block font-semibold tabular-nums">
                    {item.startDate === item.endDate
                      ? shortDate(item.startDate)
                      : `${shortDate(item.startDate)} – ${shortDate(item.endDate)}`}
                  </span>
                  {item.reason && (
                    <span className="block truncate text-sm text-muted">
                      {item.reason}
                    </span>
                  )}
                </span>
                <Button
                  variant="ghost"
                  className="min-h-10 px-3 text-sm"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(item.id)}
                >
                  Kaldır
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
