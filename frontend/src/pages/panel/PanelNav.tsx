import { NavLink } from "react-router-dom";
import { cn } from "../../lib/cn";

const items = [
  { to: "/app", label: "Bugün", end: true },
  { to: "/app/services", label: "Hizmetler", end: false },
  { to: "/app/schedule", label: "Saatler", end: false },
];

export function PanelNav() {
  return (
    <>
      <nav
        aria-label="Ana menü"
        className="mx-auto hidden max-w-3xl gap-2 px-5 pt-4 sm:flex"
      >
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "min-h-10 rounded-full px-4 text-sm font-semibold leading-10",
                isActive ? "bg-ink text-paper" : " text-muted hover:bg-line/60",
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <nav
        aria-label="Ana menü"
        className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-2 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "grid min-h-14 place-items-center text-sm font-semibold",
                isActive ? "text-cobalt" : "text-muted",
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
