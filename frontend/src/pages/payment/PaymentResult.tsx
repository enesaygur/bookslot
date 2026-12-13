import { Link, useSearchParams } from "react-router-dom";
import { Button } from "../../components/ui/Button";

type Outcome = "success" | "failed" | "late" | "error";

const content: Record<
  Outcome,
  { icon: string; tone: string; title: string; text: string }
> = {
  success: {
    icon: "✓",
    tone: "bg-mint/15 text-mint-deep",
    title: "Ödeme alındı, randevun onaylandı",
    text: "Onay e-postası yolda. Randevunu iptal etmek ya da saatini değiştirmek için e-postadaki bağlantıyı kullanabilirsin.",
  },
  failed: {
    icon: "!",
    tone: "bg-rose/15 text-rose-deep",
    title: "Ödeme tamamlanamadı",
    text: "Kartından çekim yapılmadı ve randevu oluşmadı. Saat yeniden serbest, istersen tekrar deneyebilirsin.",
  },
  late: {
    icon: "!",
    tone: "bg-saffron-soft text-ink",
    title: "Ödemen geç ulaştı",
    text: "Ödeme süresi dolduğu için bu randevu iptal edilmişti. Kartından çekim yapıldıysa işletmeyle iletişime geç, ödemenin iade edilmesi gerekir.",
  },
  error: {
    icon: "?",
    tone: "bg-saffron-soft text-ink",
    title: "Ödeme sonucu doğrulanamadı",
    text: "Kartından çekim yapıldıysa e-postanı kontrol et. Onay e-postası gelmezse işletmeyle iletişime geç.",
  },
};

function readSlug(): string | null {
  try {
    return sessionStorage.getItem("bookslot:slug");
  } catch {
    return null;
  }
}

export default function PaymentResult() {
  const [params] = useSearchParams();
  const raw = params.get("status");
  const outcome: Outcome =
    raw === "success" || raw === "failed" || raw === "late" ? raw : "error";
  const view = content[outcome];
  const slug = outcome === "success" ? null : readSlug();

  return (
    <main className="mx-auto max-w-xl px-5 py-16 text-center">
      <div
        className={`mx-auto grid size-16 place-items-center rounded-full text-3xl font-bold ${view.tone}`}
      >
        {view.icon}
      </div>
      <h1 className="mt-6 text-3xl font-bold">{view.title}</h1>
      <p className="mt-4 text-muted">{view.text}</p>

      {slug && (
        <Link to={`/b/${slug}`} className="mt-8 inline-block">
          <Button>
            {outcome === "failed" ? "Tekrar dene" : "Randevu sayfasına dön"}
          </Button>
        </Link>
      )}
    </main>
  );
}
