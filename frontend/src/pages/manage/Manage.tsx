import { Link, useSearchParams } from "react-router-dom";
import {
  useCancelManaged,
  useManagedAppointment,
} from "../../api/manageQueries";
import { useState } from "react";
import { EmptyState, ErrorState, Skeleton } from "../../components/ui/States";
import { parseApiError } from "../../lib/errors";
import { RescheduleSheet } from "./RescheduleSheet";
import { Button } from "../../components/ui/Button";
import { formatTRY } from "../../lib/money";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { dayLabel } from "../../lib/date";
import axios from "axios";

export default function Manage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";

  const query = useManagedAppointment(token);
  const cancel = useCancelManaged(token);

  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (token === "" || (query.isError && !query.data)) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16">
        {token === "" ||
        (axios.isAxiosError(query.error) &&
          query.error.response?.status === 404) ? (
          <EmptyState
            title="Randevu bulunamadı"
            description="Bağlantı geçersiz ya da hatalı. Onay e-postandaki bağlantıyı kullan."
          />
        ) : (
          <ErrorState onRetry={() => void query.refetch()} />
        )}
      </main>
    );
  }
  if (query.isPending) {
    return (
      <main className="mx-auto max-w-xl space-y-4 px-5 py-10">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-40 w-full" />
      </main>
    );
  }

  const appointment = query.data;
  const cancelled = appointment.status === "CANCELLED";

  async function onCancel() {
    setError(null);
    try {
      await cancel.mutateAsync();
      setConfirming(false);
      setNotice("Randevun iptal edildi. İptal e-postası gönderildi.");
    } catch (err) {
      setError(parseApiError(err).message);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <Link
        to={`/b/${appointment.businessSlug}`}
        className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-cobalt"
      >
        <span aria-hidden="true">←</span> {appointment.businessName}
      </Link>
      <h1 className="mt-1 text-3xl font-bold">Randevun</h1>

      {notice && (
        <p
          role="status"
          className="mt-4 rounded-control bg-mint/15 px-4 py-3 text-sm"
        >
          {notice}
        </p>
      )}

      <div className="mt-6 rounded-control border border-line bg-surface p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-lg font-semibold">{appointment.serviceName}</p>
          <StatusBadge status={appointment.status} />
        </div>
        <p className="mt-3 text-lg tabular-nums">
          {dayLabel(appointment.localDate)} · {appointment.localStart}–
          {appointment.localEnd}
        </p>
        <p className="mt-1 text-muted">
          {appointment.memberName} · {formatTRY(appointment.priceCents)}
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-rose-deep">
          {error}
        </p>
      )}

      {cancelled ? (
        <div className="mt-8 text-center">
          <p className="text-muted">Bu randevu iptal edildi.</p>
          <Link
            to={`/b/${appointment.businessSlug}`}
            className="mt-4 inline-block"
          >
            <Button>Yeni randevu al</Button>
          </Link>
        </div>
      ) : !appointment.canModify ? (
        <p className="mt-8 text-center text-muted">
          Bu randevu geçmişte kaldı, değiştirilemez.
        </p>
      ) : (
        <div className="mt-8 space-y-3">
          <Button className="w-full" onClick={() => setRescheduleOpen(true)}>
            Saati değiştir
          </Button>

          {confirming ? (
            <div className="space-y-3 rounded-control border border-line p-4">
              <p className="text-sm font-medium">
                Randevun iptal edilecek. Emin misin?
              </p>
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setConfirming(false)}
                >
                  Vazgeç
                </Button>
                <Button
                  variant="danger"
                  className="flex-1"
                  loading={cancel.isPending}
                  onClick={() => void onCancel()}
                >
                  İptal et
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => setConfirming(true)}
            >
              Randevuyu iptal et
            </Button>
          )}
        </div>
      )}
      {!cancelled && (
        <p className="mt-10 text-center">
          <Link
            to={`/b/${appointment.businessSlug}`}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-cobalt"
          >
            Başka bir randevu al
          </Link>
        </p>
      )}
      <RescheduleSheet
        token={token}
        appointment={appointment}
        open={rescheduleOpen}
        onClose={() => setRescheduleOpen(false)}
        onDone={() =>
          setNotice(
            "Randevun yeni saate taşındı. Bilgilendirme e-postası gönderildi.",
          )
        }
      />
    </main>
  );
}
