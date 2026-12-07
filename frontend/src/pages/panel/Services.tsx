import { useState } from "react";
import { useServices } from "../../api/queries";
import type { Service } from "../../api/types";
import { Button } from "../../components/ui/Button";
import { EmptyState, ErrorState, Skeleton } from "../../components/ui/States";
import { cn } from "../../lib/cn";
import { formatTRY } from "../../lib/money";
import { useBusiness } from "./useBusiness";
import { ServiceSheet } from "./ServiceSheet";

export default function Services() {
  const business = useBusiness();
  const services = useServices(business.id);
  const canEdit = business.role === "OWNER";

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);

  function openNew() {
    setEditing(null);
    setSheetOpen(true);
  }

  function openEdit(service: Service) {
    setEditing(service);
    setSheetOpen(true);
  }

  return (
    <main className="mx-auto max-w-3xl px-5 pt-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted">{business.name}</p>
          <h1 className="mt-1 text-3xl font-bold">Hizmetler</h1>
        </div>
        {canEdit && <Button onClick={openNew}>Yeni Hizmet</Button>}
      </div>

      <div className="mt-6">
        {services.isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : services.isError ? (
          <ErrorState onRetry={() => void services.refetch()} />
        ) : services.data.length === 0 ? (
          <EmptyState
            title="Henüz hizmet yok"
            description="Müşterilerin seçebileceği hizmetleri ekle: ad, süre ve fiyat yeterli."
            action={
              canEdit ? (
                <Button onClick={openNew}>İlk hizmetini ekle</Button>
              ) : undefined
            }
          />
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {services.data.map((service) => (
              <li key={service.id}>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => openEdit(service)}
                  className={cn(
                    "flex min-h-16 w-full items-center justify-between gap-4 py-3 text-left",
                    !service.isActive && "opacity-60",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">
                      {service.name}
                      {!service.isActive && (
                        <span className="ml-2 rounded-full bg-line px-2 py-0.5 text-xs font-medium">
                          Pasif
                        </span>
                      )}
                    </span>
                    <span className="block text-sm tabular-nums text-muted">
                      {service.durationMinutes} dk
                      {service.depositCents > 0 &&
                        ` · ${formatTRY(service.depositCents)} depozito`}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatTRY(service.priceCents)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ServiceSheet
        open={sheetOpen}
        service={editing}
        businessId={business.id}
        onClose={() => setSheetOpen(false)}
      />
    </main>
  );
}
