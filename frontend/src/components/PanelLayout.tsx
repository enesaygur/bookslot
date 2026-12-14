import { Outlet } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { Button } from "./ui/Button";

export function PanelLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-5">
          <p className="font-display text-lg font-bold">
            Book<span className="text-cobalt">Slot</span>
          </p>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted sm:inline">
              {user?.name}
            </span>
            <Button
              variant="ghost"
              className="min-h-10 px-3 text-sm"
              onClick={() => void logout()}
            >
              Çıkış
            </Button>
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
