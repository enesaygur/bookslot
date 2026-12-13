import { useState, type FormEvent } from "react";
import { usePublicBooking } from "../../api/publicQueries";
import type { BookingResult } from "../../api/types";
import axios from "axios";
import { parseApiError } from "../../lib/errors";
import { Field } from "../../components/ui/Field";
import { formatTRY } from "../../lib/money";
import { Button } from "../../components/ui/Button";

type Props = {
  slug: string;
  serviceId: string;
  memberId: string;
  startsAt: string;
  depositCents: number;
  onBooked: (result: BookingResult) => void;
  onSlotTaken: () => void;
};

export function BookingForm(props: Props) {
  const {
    slug,
    serviceId,
    memberId,
    startsAt,
    depositCents,
    onBooked,
    onSlotTaken,
  } = props;
  const booking = usePublicBooking(slug);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Adınızı yazın";
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      next.email = "Geçerli bir e-posta yaz.";
    if (phone.trim() && (phone.trim().length < 7 || phone.trim().length > 20)) {
      next.phone = "Telefon 7 ile 20 karakter arasında olmalıdır";
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    try {
      const result = await booking.mutateAsync({
        memberId,
        serviceId,
        startsAt,
        customerName: name.trim(),
        customerEmail: email.trim(),
        ...(phone.trim() ? { customerPhone: phone.trim() } : {}),
      });

      if (result.payment) {
        setRedirecting(true);
        try {
          sessionStorage.setItem("bookslot:slug", slug);
        } catch {
          // Gizli sekmede depolama kapalı olabilir; "tekrar dene" bağlantısı çıkmaz
        }
        window.location.assign(result.payment.pageUrl);
        return;
      }
      onBooked(result);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        onSlotTaken();
        return;
      }
      setFormError(parseApiError(err).message);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field
        label="Ad Soyad"
        autoComplete="name"
        value={name}
        error={errors.name}
        onChange={(event) => setName(event.target.value)}
      />
      <Field
        label="E-posta"
        type="email"
        autoComplete="email"
        hint="Onay ve randevu yönetme bağlantısı buraya gelir."
        value={email}
        error={errors.email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Field
        label="Telefon (opsiyonel)"
        type="tel"
        autoComplete="tel"
        value={phone}
        error={errors.phone}
        onChange={(event) => setPhone(event.target.value)}
      />
      {depositCents > 0 && (
        <p className="rounded-control bg-saffron-soft px-4 py-3 text-sm">
          Randevuyu kesinleştirmek için {formatTRY(depositCents)} ön ödeme
          yapacaksın. 15 dakika içinde ödeme tamamlanmazsa saat tekrar serbest
          kalır.
        </p>
      )}

      {formError && (
        <p role="alert" className="text-sm text-rose-deep">
          {formError}
        </p>
      )}

      <Button
        type="submit"
        loading={booking.isPending || redirecting}
        className="w-full"
      >
        {depositCents > 0 ? "Ödemeye geç" : "Randevuyu al"}
      </Button>

      <p className="text-center text-xs text-muted">
        Bilgilerin yalnızca bu randevu için kullanılır.
      </p>
    </form>
  );
}
