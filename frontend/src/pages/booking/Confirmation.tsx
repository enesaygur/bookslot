import { Link } from "react-router-dom";
import type { BookingResult } from "../../api/types";
import { Button } from "../../components/ui/Button";

type Props = {
  businessName: string;
  serviceName: string;
  whenLabel: string;
  result: BookingResult;
  slug: string;
};

export function Confirmation({
  businessName,
  serviceName,
  whenLabel,
  result,
  slug,
}: Props) {
  return (
    <main className="mx-auto max-w-xl px-5 py-16 text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-mint/15 text-3xl text-mint-deep">
        ✓
      </div>
      <h1 className="mt-6 text-3xl font-bold">Randevun onaylandı</h1>

      <div className="mt-8 rounded-control border border-line bg-surface p-5 text-left">
        <p className="font-semibold">{serviceName}</p>
        <p className="mt-1 tabular-nums text-muted">{whenLabel}</p>
        <p className="mt-1 text-muted">{businessName}</p>
      </div>
      <p className="mt-6 text-sm text-muted">
        Onay e-postası gönderdik. İptal etmek veya saati değiştirmek için
        e-postadaki bağlantıyı ya da aşağıdaki düğmeyi kullanabilirsin.
      </p>

      <Link
        to={`/manage?token=${result.manageToken}`}
        className="mt-6 inline-block"
      >
        <Button variant="secondary">Randevumu yönet</Button>
      </Link>
      <Link
        to={`/b/${slug}`}
        className="mt-4 flex min-h-11 items-center justify-center text-sm font-semibold text-cobalt"
      >
        Başka bir randevu al
      </Link>
    </main>
  );
}
