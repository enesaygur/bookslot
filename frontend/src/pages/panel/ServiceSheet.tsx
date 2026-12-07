import { useState, type FormEvent } from "react";
import {
  useArchiveService,
  useCreateService,
  useUpdateService,
} from "../../api/queries";
import type { Service } from "../../api/types";
import { centsToInput, formatTRY, parseTryToCents } from "../../lib/money";
import { parseApiError } from "../../lib/errors";
import { Field } from "../../components/ui/Field";
import { Button } from "../../components/ui/Button";
import { Sheet } from "../../components/ui/Sheet";

type Props = {
  businessId: string;
  open: boolean;
  service: Service | null;
  onClose: () => void;
};

function ServiceForm({ businessId, service, onClose }: Omit<Props, "open">) {
  const create = useCreateService(businessId);
  const update = useUpdateService(businessId);
  const archive = useArchiveService(businessId);

  const [name, setName] = useState(service?.name ?? "");
  const [description, setDescription] = useState(service?.description ?? "");
  const [duration, setDuration] = useState(
    String(service?.durationMinutes ?? 30),
  );
  const [price, setPrice] = useState(
    service ? centsToInput(service.priceCents) : "",
  );
  const [deposit, setDeposit] = useState(
    service ? centsToInput(service.depositCents) : "0",
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const busy = create.isPending || update.isPending || archive.isPending;

  const priceCents = price.trim() === "" ? null : parseTryToCents(price);
  const depositCents = parseTryToCents(deposit.trim() === "" ? "0" : deposit);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    const minutes = Number(duration);
    const next: Record<string, string> = {};

    if (name.trim().length < 2) next.name = "Hizmetin adını yaz.";
    if (
      !Number.isInteger(minutes) ||
      minutes < 5 ||
      minutes > 480 ||
      minutes % 5 !== 0
    ) {
      next.duration = "5 ile 480 arasında, 5'in katı olmalı.";
    }
    if (priceCents === null) next.price = "Geçerli bir tutar gir.";
    if (depositCents === null) next.deposit = "Geçerli bir tutar gir.";
    if (
      priceCents !== null &&
      depositCents !== null &&
      depositCents > priceCents
    ) {
      next.deposit = "Depozito fiyatı aşamaz.";
    }

    setErrors(next);
    if (
      Object.keys(next).length > 0 ||
      priceCents === null ||
      depositCents === null
    )
      return;

    const data = {
      name: name.trim(),
      durationMinutes: minutes,
      priceCents,
      depositCents,
    };

    try {
      if (service) {
        await update.mutateAsync({
          id: service.id,
          data: { ...data, description: description.trim() },
        });
      } else {
        await create.mutateAsync({
          ...data,
          ...(description.trim() ? { description: description.trim() } : {}),
        });
      }
      onClose();
    } catch (err) {
      setFormError(parseApiError(err).message);
    }
  }

  async function toggleActive() {
    if (!service) return;
    setFormError(null);

    try {
      if (service.isActive) {
        await archive.mutateAsync(service.id);
      } else {
        await update.mutateAsync({ id: service.id, data: { isActive: true } });
      }
      onClose();
    } catch (err) {
      setFormError(parseApiError(err).message);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field
        label="Hizmet Adı"
        placeholder="Saç Kesimi"
        value={name}
        error={errors.name}
        onChange={(event) => setName(event.target.value)}
      />
      <Field
        label="Açıklama (isteğe bağlı)"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <Field
        label="Süre (dakika)"
        inputMode="numeric"
        value={duration}
        error={errors.duration}
        onChange={(event) => setDuration(event.target.value)}
      />
      <Field
        label="Fiyat (₺)"
        inputMode="decimal"
        placeholder="250"
        hint={
          priceCents !== null ? formatTRY(priceCents) : "Örn. 250 veya 250,50"
        }
        value={price}
        error={errors.price}
        onChange={(event) => setPrice(event.target.value)}
      />
      <Field
        label="Randevu anında alınacak depozito (₺)"
        inputMode="decimal"
        hint={
          depositCents && depositCents > 0
            ? `${formatTRY(depositCents)} online ödenir, randevu ödeme sonrası onaylanır.`
            : "0 yazarsan ödeme istenmez, randevu hemen onaylanır."
        }
        value={deposit}
        error={errors.deposit}
        onChange={(event) => setDeposit(event.target.value)}
      />
      {formError && (
        <p role="alert" className="text-sm text-rose-deep">
          {formError}
        </p>
      )}
      <Button
        type="submit"
        loading={create.isPending || update.isPending}
        className="w-full"
      >
        {service ? "Kaydet" : "Hizmeti Ekle"}
      </Button>

      {service && (
        <div className="border-t border-line pt-4">
          <Button
            variant="secondary"
            className="w-full"
            disabled={busy}
            loading={archive.isPending}
            onClick={() => void toggleActive()}
          >
            {service.isActive ? "Pasife al" : "Aktif yap"}
          </Button>
          {service.isActive && (
            <p className="mt-2 text-sm text-muted">
              Pasif hizmet müşteri sayfasında görünmez. Geçmiş randevular
              etkilenmez.
            </p>
          )}
        </div>
      )}
    </form>
  );
}

export function ServiceSheet({ open, service, businessId, onClose }: Props) {
  return (
    <Sheet
      open={open}
      title={service ? "Hizmeti düzenle" : "Yeni hizmet"}
      onClose={onClose}
    >
      {open && (
        <ServiceForm
          key={service?.id ?? "new"}
          businessId={businessId}
          service={service}
          onClose={onClose}
        />
      )}
    </Sheet>
  );
}
