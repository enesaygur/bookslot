import { useState, type ReactNode } from "react";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { Sheet } from "../components/ui/Sheet";
import { SlotButton, type SlotState } from "../components/ui/SlotButton";
import { EmptyState, ErrorState, Skeleton } from "../components/ui/States";
import { StatusBadge } from "../components/ui/StatusBadge";
import { Timeline, type TimelineItem } from "../components/ui/Timeline";

const slots: Array<[string, SlotState]> = [
  ["09:00", "free"],
  ["09:15", "free"],
  ["09:30", "held"],
  ["09:45", "taken"],
  ["10:00", "free"],
  ["10:15", "free"],
  ["10:30", "free"],
  ["10:45", "taken"],
];

const day: TimelineItem[] = [
  { id: "1", start: "09:00", end: "09:30", title: "Ayşe Yılmaz", subtitle: "Saç kesimi", status: "CONFIRMED" },
  { id: "2", start: "09:45", end: "10:45", title: "Mehmet Demir", subtitle: "Saç boyama", status: "PENDING_PAYMENT" },
  { id: "3", start: "11:00", end: "11:30", title: "Zeynep Kaya", subtitle: "Fön", status: "CANCELLED" },
  { id: "4", start: "13:00", end: "14:00", title: "Can Öztürk", subtitle: "Sakal tıraşı", status: "CONFIRMED" },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function Design() {
  const [selected, setSelected] = useState("10:00");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  function fakeSubmit() {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  }

  return (
    <main className="mx-auto max-w-xl space-y-12 px-5 py-10">
      <header>
        <p className="text-sm font-medium text-muted">Bileşen galerisi</p>
        <h1 className="mt-1 text-4xl font-bold">BookSlot</h1>
      </header>

      <Section title="Saat hapları">
        <div className="flex flex-wrap gap-2">
          {slots.map(([time, state]) => (
            <SlotButton
              key={time}
              time={time}
              state={state === "free" && time === selected ? "selected" : state}
              onSelect={() => setSelected(time)}
            />
          ))}
        </div>
      </Section>

      <Section title="Günün çizgisi">
        <Timeline startHour={9} endHour={15} items={day} />
      </Section>

      <Section title="Düğmeler">
        <div className="flex flex-wrap gap-3">
          <Button loading={loading} onClick={fakeSubmit}>
            Randevuyu onayla
          </Button>
          <Button variant="secondary">İptal</Button>
          <Button variant="ghost">Daha fazla</Button>
          <Button variant="danger">Randevuyu sil</Button>
        </div>
      </Section>

      <Section title="Form">
        <div className="space-y-4">
          <Field label="Ad soyad" placeholder="Ayşe Yılmaz" autoComplete="name" />
          <Field label="E-posta" type="email" hint="Onay bu adrese gelir." defaultValue="ayse@" error="Geçerli bir e-posta gir." />
        </div>
      </Section>

      <Section title="Durumlar">
        <div className="flex flex-wrap gap-2">
          <StatusBadge status="CONFIRMED" />
          <StatusBadge status="PENDING_PAYMENT" />
          <StatusBadge status="CANCELLED" />
        </div>
      </Section>

      <Section title="Yükleniyor, boş, hata">
        <div className="space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-12 w-full" />
          </div>
          <EmptyState
            title="Bugün randevu yok"
            description="Müsait saatlerini paylaşınca randevular burada görünecek."
            action={<Button variant="secondary">Çalışma saatlerini ayarla</Button>}
          />
          <ErrorState onRetry={() => undefined} />
        </div>
      </Section>

      <Section title="Alttan panel">
        <Button variant="secondary" onClick={() => setSheetOpen(true)}>
          Paneli aç
        </Button>
        <Sheet open={sheetOpen} title="Randevu özeti" onClose={() => setSheetOpen(false)}>
          <p className="text-muted">Saç kesimi, 10:00, Ali Berber.</p>
          <Button className="mt-5 w-full" onClick={() => setSheetOpen(false)}>
            Tamam
          </Button>
        </Sheet>
      </Section>
    </main>
  );
}