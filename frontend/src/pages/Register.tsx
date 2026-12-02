import { useState, type FormEvent } from "react";
import { api } from "../lib/api";
import { parseApiError } from "../lib/errors";
import { AuthLayout } from "../components/AuthLayout";
import { Link } from "react-router-dom";
import { Field } from "../components/ui/Field";
import { Button } from "../components/ui/Button";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Adını yaz.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      next.email = "Geçerli bir e-posta gir.";
    if (password.length < 8) next.password = "Şifre en az 8 karakter olmalı.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    try {
      await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim(),
        password,
      });
      setDone(true);
    } catch (err) {
      setFormError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <AuthLayout
        title="E-postanı kontrol et"
        subtitle={`${email.trim()} adresine bir doğrulama bağlantısı gönderdik. Bağlantıya tıklayınca giriş yapabilirsin.`}
        footer={
          <Link to="/login" className="font-semibold text-cobalt">
            Giriş yap
          </Link>
        }
      >
        <p className="text-sm text-muted">
          E-posta birkaç dakika içinde gelmezse spam klasörüne bak.
        </p>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout
      title="Hesap oluştur"
      subtitle="Randevu sistemini dakikalar içinde kur"
      footer={
        <>
          Zaten hesabın var mı?{" "}
          <Link to="/login" className="font-semibold text-cobalt">
            Giriş yap
          </Link>
        </>
      }
    >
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
          inputMode="email"
          autoComplete="email"
          value={email}
          error={errors.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Field
          label="Şifre"
          type="password"
          autoComplete="new-password"
          hint="En az 8 karakter"
          value={password}
          error={errors.password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {formError && (
          <p role="alert" className="text-sm text-rose-deep">
            {formError}
          </p>
        )}
        <Button type="submit" loading={loading} className="w-full">
          Kayıt ol
        </Button>
      </form>
    </AuthLayout>
  );
}
