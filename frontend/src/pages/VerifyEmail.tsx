import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { parseApiError } from "../lib/errors";
import { AuthLayout } from "../components/AuthLayout";
import { Skeleton } from "../components/ui/States";

type State =
  | { kind: "loading" }
  | { kind: "success" }
  | { kind: "error"; message: string };

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [state, setState] = useState<State>({ kind: "loading" });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    if (!token) {
      setState({ kind: "error", message: "Bağlantı eksik ya da bozuk." });
      return;
    }

    api
      .post("/auth/verify-email", { token })
      .then(() => setState({ kind: "success" }))
      .catch((err) =>
        setState({ kind: "error", message: parseApiError(err).message }),
      );
  }, [token]);

  return (
    <AuthLayout
      title={
        state.kind === "success"
          ? "E-posta doğrulandı"
          : state.kind === "error"
            ? "Doğrulanamadı"
            : "Doğrulanıyor..."
      }
      footer={<Link to="/login">Giriş sayfasına git</Link>}
    >
      {state.kind === "loading" && <Skeleton className="h-12 w-full" />}
      {state.kind === "success" && (
        <p className="text-muted">Artık giriş yapabilirsin.</p>
      )}
      {state.kind === "error" && (
        <p role="alert" className="text-rose-deep">
          {state.message}
        </p>
      )}
    </AuthLayout>
  );
}
