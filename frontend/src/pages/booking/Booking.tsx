import { useParams } from "react-router-dom";
import { usePublicBusiness, usePublicSlots } from "../../api/publicQueries";
import { useState } from "react";
import type { BookingResult } from "../../api/types";
import { addDays, dayLabel, todayIn } from "../../lib/date";
import axios from "axios";
import { EmptyState, ErrorState, Skeleton } from "../../components/ui/States";
import { Confirmation } from "./Confirmation";
import { formatTRY } from "../../lib/money";
import { cn } from "../../lib/cn";
import { BookingForm } from "./BookingForm";
import { Sheet } from "../../components/ui/Sheet";
import { DayStrip } from "./DayStrip";
import { Button } from "../../components/ui/Button";

const DAY_COUNT = 14;

export default function Booking() {
  const { slug = "" } = useParams();
  const businessQuery = usePublicBusiness(slug);
  const business = businessQuery.data;

  const [serviceChoice, setServiceChoice] = useState<string | null>(null);
  const [memberChoice, setMemberChoice] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [slotStart, setSlotStart] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<BookingResult | null>(null);

  const service =
    business?.services.find((item) => item.id === serviceChoice) ??
    (business?.services.length === 1 ? business.services[0] : null) ??
    null;

  const member =
    business?.members.find((item) => item.id === memberChoice) ??
    (business?.members.length === 1 ? business.members[0] : null) ??
    null;

  const days = business
    ? Array.from({ length: DAY_COUNT }, (_, index) =>
        addDays(todayIn(business.timezone), index),
      )
    : [];

  const date = days[offset] ?? null;

  const slots = usePublicSlots(
    slug,
    service?.id ?? null,
    member?.id ?? null,
    date,
  );

  const selectedSlot =
    slots.data?.find((slot) => slot.start === slotStart) ?? null;

  if (businessQuery.isError) {
    const notFound =
      axios.isAxiosError(businessQuery.error) &&
      businessQuery.error.response?.status === 404;

    return (
      <main className="mx-auto max-w-xl px-5 py-16">
        {notFound ? (
          <EmptyState
            title="İşletme bulunamadı"
            description="Adresi kontrol et ya da işletmeden doğru bağlantıyı iste."
          />
        ) : (
          <ErrorState onRetry={() => void businessQuery.refetch()} />
        )}
      </main>
    );
  }

  if (!business || !date) {
    return (
      <main className="mx-auto max-w-xl space-y-4 px-5 py-10">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-48 w-full" />
      </main>
    );
  }

  if (confirmed && service && selectedSlot) {
    return (
      <Confirmation
        businessName={business.name}
        serviceName={service.name}
        whenLabel={`${dayLabel(date)} · ${selectedSlot.localStart}`}
        result={confirmed}
        slug={slug}
      />
    );
  }

  const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  function chooseService(id: string) {
    setServiceChoice(id);
    setSlotStart(null);
    setNotice(null);
  }

  function chooseMember(id: string) {
    setMemberChoice(id);
    setSlotStart(null);
    setNotice(null);
  }

  function chooseDay(day: string) {
    setOffset(days.indexOf(day));
    setSlotStart(null);
    setNotice(null);
  }
  return (
    <>
      <main className="mx-auto max-w-xl px-5 pb-40 pt-10">
        <p className="text-sm font-medium text-muted">Online randevu</p>
        <h1 className="mt-1 text-4xl font-bold">{business.name}</h1>
        <section className="mt-10">
          <h2 className="text-lg font-semibold">Hizmet</h2>
          <div
            role="radiogroup"
            aria-label="Hizmet"
            className="mt-3 divide-y divide-line border-y border-line"
          >
            {business.services.map((item) => {
              const selected = item.id === service?.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => chooseService(item.id)}
                  className={cn(
                    "flex min-h-16 w-full items-center justify-between gap-4 border-l-4 py-3 pl-4 pr-2 text-left",
                    selected
                      ? "border-cobalt bg-cobalt/10"
                      : "border-transparent",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block font-semibold">{item.name}</span>
                    <span className="block text-sm text-muted">
                      {item.durationMinutes} dk
                      {item.depositCents > 0 &&
                        ` · ${formatTRY(item.depositCents)} ön ödeme`}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatTRY(item.priceCents)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
        {service && business.members.length > 1 && (
          <section className="mt-10">
            <h2 className="text-lg font-semibold">Kiminle?</h2>
            <div
              role="radiogroup"
              aria-label="Personel"
              className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1"
            >
              {business.members.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={item.id === member?.id}
                  onClick={() => chooseMember(item.id)}
                  className={cn(
                    "min-h-11 shrink-0 rounded-full border px-5 font-medium",
                    item.id === member?.id
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-surface",
                  )}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </section>
        )}
        {service && member && (
          <>
            <section className="mt-10">
              <h2 className="text-lg font-semibold">Gün</h2>
              <div className="mt-3">
                <DayStrip days={days} selected={date} onSelect={chooseDay} />
              </div>
            </section>

            <section className="mt-10">
              <h2 className="text-lg font-semibold">{dayLabel(date)}</h2>

              {notice && (
                <p
                  role="alert"
                  className="mt-3 rounded-control bg-rose/10 px-4 py-3 text-sm text-rose-deep"
                >
                  {notice}
                </p>
              )}

              <div className="mt-3">
                {slots.isPending ? (
                  <div className="grid grid-cols-4 gap-2">
                    {Array.from({ length: 8 }, (_, index) => (
                      <Skeleton key={index} className="h-11 w-full" />
                    ))}
                  </div>
                ) : slots.isError ? (
                  <ErrorState onRetry={() => void slots.refetch()} />
                ) : slots.data.length === 0 ? (
                  <EmptyState
                    title="Bu gün müsait saat yok"
                    description="Başka bir gün seçebilirsin."
                  />
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {slots.data.map((slot) => {
                      const selected = slot.start === slotStart;

                      return (
                        <button
                          key={slot.start}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setSlotStart(slot.start);
                            setNotice(null);
                          }}
                          className={cn(
                            "min-h-11 rounded-control border text-base font-medium tabular-nums",
                            selected
                              ? "border-ink bg-ink text-paper"
                              : "border-line bg-surface hover:border-cobalt",
                          )}
                        >
                          {slot.localStart}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {browserZone !== business.timezone && (
                <p className="mt-3 text-xs text-muted">
                  Saatler işletmenin saat dilimine göredir ({business.timezone}
                  ).
                </p>
              )}
            </section>
          </>
        )}

        <footer className="mt-16 text-center text-xs text-muted">
          BookSlot ile randevu
        </footer>
      </main>

      {service && member && selectedSlot && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-4 px-5 py-3">
            <div className="min-w-0">
              <p className="truncate font-semibold">
                {service.name} · {formatTRY(service.priceCents)}
              </p>
              <p className="truncate text-sm tabular-nums text-muted">
                {dayLabel(date)} · {selectedSlot.localStart}
              </p>
            </div>
            <Button onClick={() => setFormOpen(true)}>Devam</Button>
          </div>
        </div>
      )}

      <Sheet
        open={formOpen}
        title="Bilgilerin"
        onClose={() => setFormOpen(false)}
      >
        {formOpen && service && member && selectedSlot && (
          <BookingForm
            slug={slug}
            serviceId={service.id}
            memberId={member.id}
            startsAt={selectedSlot.start}
            depositCents={service.depositCents}
            onBooked={(result) => {
              setFormOpen(false);
              setConfirmed(result);
            }}
            onSlotTaken={() => {
              setFormOpen(false);
              setSlotStart(null);
              setNotice("Bu saat az önce doldu. Başka bir saat seç.");
              void slots.refetch();
            }}
          />
        )}
      </Sheet>
    </>
  );
}
