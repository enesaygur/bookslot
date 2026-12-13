import { useState } from "react";
import { useRescheduleManaged } from "../../api/manageQueries";
import type { ManagedAppointment } from "../../api/types";
import { addDays, dayLabel, todayIn } from "../../lib/date";
import { usePublicSlots } from "../../api/publicQueries";
import axios from "axios";
import { parseApiError } from "../../lib/errors";
import { DayStrip } from "../booking/DayStrip";
import { SlotPicker } from "../booking/SlotPicker";
import { Button } from "../../components/ui/Button";
import { Sheet } from "../../components/ui/Sheet";

type Props = {
  token: string;
  appointment: ManagedAppointment;
  open: boolean;
  onClose: () => void;
  onDone: () => void;
};

function RescheduleForm({
  token,
  appointment,
  onClose,
  onDone,
}: Omit<Props, "open">) {
  const reschedule = useRescheduleManaged(token);
  const days = Array.from({ length: 14 }, (_, index) =>
    addDays(todayIn(appointment.timeZone), index),
  );
  const [date, setDate] = useState(days[0]);
  const [slotStart, setSlotStart] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const slots = usePublicSlots(
    appointment.businessSlug,
    appointment.serviceId,
    appointment.memberId,
    date,
  );

  async function onConfirm() {
    if (!slotStart) return;
    setError(null);

    try {
      await reschedule.mutateAsync(slotStart);
      onDone();
      onClose();
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setSlotStart(null);
        setError("Bu saat az önce doldu. Başka bir saat seçin.");
        void slots.refetch();
        return;
      }
      setError(parseApiError(err).message);
    }
  }

  return (
    <div className="space-y-5">
      <DayStrip
        days={days}
        selected={date}
        onSelect={(day) => {
          setDate(day);
          setSlotStart(null);
          setError(null);
        }}
      />
      <div>
        <p className="mb-3 font-semibold">{dayLabel(date)}</p>
        <SlotPicker
          query={slots}
          selected={slotStart}
          onSelect={setSlotStart}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-rose-deep">
          {error}
        </p>
      )}
      <Button
        className="w-full"
        disabled={!slotStart}
        loading={reschedule.isPending}
        onClick={() => void onConfirm()}
      >
        Bu saate taşı
      </Button>
    </div>
  );
}

export function RescheduleSheet({ open, ...rest }: Props) {
  return (
    <Sheet open={open} title="Yeni saat seç" onClose={rest.onClose}>
      {open && <RescheduleForm {...rest} />}
    </Sheet>
  );
}
