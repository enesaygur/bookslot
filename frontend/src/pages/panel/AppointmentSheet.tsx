import { useState } from "react";
import { useCancelAppointment } from "../../api/queries";
import type { Appointment } from "../../api/types";
import { parseApiError } from "../../lib/errors";
import { Sheet } from "../../components/ui/Sheet";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { Button } from "../../components/ui/Button";

type Props = {
  businessId: string;
  appointment: Appointment | null;
  onClose: () => void;
};

export function AppointmentSheet({ businessId, appointment, onClose }: Props) {
  const cancel = useCancelAppointment(businessId);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function close() {
    setConfirming(false);
    setError(null);
    onClose();
  }

  const canCancel =
    appointment !== null &&
    appointment.status !== "CANCELLED" &&
    new Date(appointment.startsAt) > new Date();

  async function confirmCancel() {
    if (!appointment) return;
    try {
      await cancel.mutateAsync(appointment.id);
      close();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  }

  return (
    <Sheet
      open={appointment !== null}
      title={appointment?.serviceName ?? ""}
      onClose={close}
    >
      {appointment && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-lg font-semibold tabular-nums">
              {appointment.localStart} - {appointment.localEnd}
            </p>
            <StatusBadge status={appointment.status} />
          </div>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-muted">Müşteri</dt>
              <dd className="font-medium">{appointment.customerName}</dd>
            </div>
            <div>
              <dt className="text-muted">E-posta</dt>
              <dd>
                <a
                  className="font-medium text-cobalt"
                  href={`mailto:${appointment.customerEmail}`}
                >
                  {appointment.customerEmail}
                </a>
              </dd>
            </div>
            {appointment.customerPhone && (
              <div>
                <dt className="text-muted">Telefon</dt>
                <dd>
                  <a
                    className="font-medium text-cobalt"
                    href={`tel:${appointment.customerPhone}`}
                  >
                    {appointment.customerPhone}
                  </a>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-muted">Personel</dt>
              <dd className="font-medium">{appointment.memberName}</dd>
            </div>
            {appointment.notes && (
              <div>
                <dt className="text-muted">Not</dt>
                <dd className="font-medium">{appointment.notes}</dd>
              </div>
            )}
          </dl>
          {error && (
            <p role="alert" className="text-sm text-rose-deep">
              {error}
            </p>
          )}

          {canCancel &&
            (confirming ? (
              <div className="space-y-3">
                <p className="text-sm font-medium">
                  Randevu iptal edilecek ve müşteriye e-posta gidecek. Emin
                  misin?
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
                    onClick={() => void confirmCancel()}
                  >
                    İptal Et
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
            ))}
        </div>
      )}
    </Sheet>
  );
}
