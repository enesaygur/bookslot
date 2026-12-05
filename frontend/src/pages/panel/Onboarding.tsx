import { useState, type FormEvent } from "react";
import { useCreateBusiness } from "../../api/queries";
import { slugify } from "../../lib/date";
import { parseApiError } from "../../lib/errors";
import { Field } from "../../components/ui/Field";
import { Button } from "../../components/ui/Button";

export default function Onboarding() {
  const create = useCreateBusiness();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onNameChange(value: string) {
    setName(value);

    if (!slugTouched) setSlug(slugify(value));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Business name must be at least 2 characters long.");
      return;
    }

    if (slug.length < 3 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      setError(
        "Adres en az 3 karakter olmalı, yalnızca küçük harf, rakam ve tire içerebilir.",
      );
      return;
    }

    try {
      await create.mutateAsync({ name: name.trim(), slug });
    } catch (err) {
      setError(parseApiError(err).message);
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-12">
      <h1 className="text-3xl font-bold">İşletmeni kur</h1>
      <p className="mt-2 text-muted">
        Müşterilerin bu bilgilerle seni bulacak. Sonradan değiştirebilirsin.
      </p>
      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-4">
        <Field
          label="İşletme Adı"
          placeholder="Ali Berber"
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
        />
        <Field
          label="Adres"
          hint="Müşterilerin randevu alacağı sayfanın adı."
          value={slug}
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(slugify(event.target.value));
          }}
        />

        {error && (
          <p role="alert" className="text-sm text-rose-deep">
            {error}
          </p>
        )}

        <Button type="submit" loading={create.isPending} className="w-full">
          İşletmemi oluştur
        </Button>
      </form>
    </main>
  );
}
