import { useMemo, useState } from "react";
import {
  useBusinessDetail,
  useDayAppointments,
  useMembers,
} from "../../api/queries";
import type { Business } from "../../api/types";
import { useAuth } from "../../auth/useAuth";
import { addDays, dayLabel, todayIn } from "../../lib/date";
import { Timeline, type TimelineItem } from "../../components/ui/Timeline";
import { Button } from "../../components/ui/Button";
import { cn } from "../../lib/cn";
import { EmptyState, ErrorState, Skeleton } from "../../components/ui/States";
import { AppointmentSheet } from "./AppointmentSheet";

const HOUR_FLOOR = 8;
const HOUR_CEIL = 20;

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

export default function Today({ business }: { business: Business }) {
  const { user } = useAuth();
  const detail = useBusinessDetail(business.id);
  const members = useMembers(business.id);
  const timeZone = detail.data?.timezone;

  const [offset, setOffset] = useState(0);
  const [chosenMemberId, setChosenMemberId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const date = timeZone ? addDays(todayIn(timeZone), offset) : null;
  const appointments = useDayAppointments(business.id, date);

  const myMember = members.data?.find((member) => member.user.id === user?.id);
  const activeMemberId =
    chosenMemberId ?? myMember?.id ?? members.data?.[0]?.id ?? null;

  const visible = useMemo(
    () =>
      (appointments.data ?? []).filter(
        (item) => item.memberId === activeMemberId,
      ),
    [appointments.data, activeMemberId],
  );

  const range = useMemo(() => {
    const starts = visible.map((item) =>
      Math.floor(toMinutes(item.localStart) / 60),
    );
    const ends = visible.map((item) =>
      Math.ceil(toMinutes(item.localEnd) / 60),
    );
    return {
      startHour: Math.min(HOUR_FLOOR, ...starts),
      endHour: Math.max(HOUR_CEIL, ...ends),
    };
  }, [visible]);

  const items: TimelineItem[] = visible.map((item) => ({
    id: item.id,
    start: item.localStart,
    end: item.localEnd,
    title: item.customerName,
    subtitle: item.serviceName,
    status: item.status,
  }));

  const activeCount = visible.filter(
    (item) => item.status !== "CANCELLED",
  ).length;
  const pendingCount = visible.filter(
    (item) => item.status === "PENDING_PAYMENT",
  ).length;
  const selected = visible.find((item) => item.id === selectedId) ?? null;

  const isLoading = appointments.isPending || date === null;

  return (
    <main className="mx-auto max-w-3xl px-5 pb-16 pt-6">
      <p className="text-sm font-medium text-muted">{business.name}</p>

      <div className="mt-1 flex items-end justify-between gap-3">
        <h1 className="text-3xl font-bold">{date ? dayLabel(date) : "…"}</h1>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            aria-label="Önceki gün"
            className="min-h-11 px-3"
            onClick={() => setOffset((value) => value - 1)}
          >
            ←
          </Button>
          <Button
            variant="secondary"
            aria-label="Sonraki gün"
            className="min-h-11 px-3"
            onClick={() => setOffset((value) => value + 1)}
          >
            →
          </Button>
        </div>
      </div>

      {offset !== 0 && (
        <button
          type="button"
          onClick={() => setOffset(0)}
          className="mt-2 text-sm font-semibold text-cobalt"
        >
          Bugüne dön
        </button>
      )}

      {business.role === "OWNER" && (members.data?.length ?? 0) > 1 && (
        <div
          className="mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1"
          role="tablist"
          aria-label="Personel"
        >
          {members.data?.map((member) => (
            <button
              key={member.id}
              type="button"
              role="tab"
              aria-selected={member.id === activeMemberId}
              onClick={() => setChosenMemberId(member.id)}
              className={cn(
                "min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium",
                member.id === activeMemberId
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-surface text-ink",
              )}
            >
              {member.user.name}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : appointments.isError ? (
          <ErrorState onRetry={() => void appointments.refetch()} />
        ) : visible.length === 0 ? (
          <EmptyState
            title="Bugün randevu yok"
            description="Yeni randevular burada görünecek"
          />
        ) : (
          <>
            <p className="text-sm text-muted">
              {activeCount} randevu{" "}
              {pendingCount > 0 ? `${pendingCount} ödeme bekliyor` : ""}
            </p>
            <Timeline
              startHour={range.startHour}
              endHour={range.endHour}
              items={items}
              onSelect={setSelectedId}
            />
          </>
        )}
      </div>

      <AppointmentSheet
        businessId={business.id}
        appointment={selected}
        onClose={() => setSelectedId(null)}
      />
    </main>
  );
}
