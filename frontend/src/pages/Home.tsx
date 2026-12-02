import { useAuth } from "../auth/useAuth";
import { Button } from "../components/ui/Button";

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <p className="text-sm font-medium text-muted">Panel</p>
      <h1 className="mt-1 text-3xl font-bold">Merhaba, {user?.name}</h1>
      <p className="mt-2 text-muted">Randevu paneli alanı</p>
      <Button
        variant="secondary"
        className="mt-6"
        onClick={() => void logout()}
      >Çıkış yap</Button>
    </main>
  );
}
