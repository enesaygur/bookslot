import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { useState, type FormEvent } from "react";
import { parseApiError, type ParsedError } from "../lib/errors";
import { api } from "../lib/api";
import { AuthLayout } from "../components/AuthLayout";
import { Field } from "../components/ui/Field";
import { Button } from "../components/ui/Button";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/app";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<ParsedError | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!email.trim() || !password) {
      setError({ message: "E-posta ve şifreni gir.", code: null });
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(parseApiError(err));
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    await api
      .post("/auth/resend-verification", { email: email.trim() })
      .catch(() => undefined);
    setNotice("Adres kayıtlıysa yeni doğrulama bağlantısı gönderildi.");
  }

  return (
    <AuthLayout
      title="Tekrar hoş geldin"
      subtitle="Randevularını yönetmek için giriş yap."
      footer={
        <>
          Hesabın yok mu?{" "}
          <Link to="/register" className="font-semibold text-cobalt">
            Kayıt ol
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field
          label="E-posta"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Field
          label="Şifre"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error && (
          <div role="alert" className="space-y-2 text-sm text-rose-deep">
            <p>{error.message}</p>
            {error.code === "EMAIL_NOT_VERIFIED" && (
              <button
                type="button"
                onClick={resend}
                className="font-semibold underline"
              >
                Doğrulama e-postasını tekrar gönder
              </button>
            )}
          </div>
        )}
        {notice && <p className="text-sm text-mint-deep">{notice}</p>}

        <Button type="submit" loading={loading} className="w-full">
          Giriş yap
        </Button>
      </form>
    </AuthLayout>
  );
}
