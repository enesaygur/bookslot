import { type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Button } from "./Button";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-control bg-line/70", className)} />;
}

type EmptyProps = { title: string; description?: string; action?: ReactNode };

export function EmptyState({ title, description, action }: EmptyProps) {
  return (
    <div className="rounded-sheet border border-dashed border-line px-6 py-10 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      {description && <p className="mx-auto mt-1.5 max-w-sm text-muted">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

type ErrorProps = { message?: string; onRetry?: () => void };

export function ErrorState({ message = "Bir şeyler ters gitti.", onRetry }: ErrorProps) {
  return (
    <div role="alert" className="rounded-sheet bg-rose-soft px-6 py-8 text-center">
      <p className="font-display text-lg font-semibold">{message}</p>
      <p className="mt-1 text-sm text-muted">Bağlantını kontrol edip tekrar dene.</p>
      {onRetry && (
        <div className="mt-5 flex justify-center">
          <Button variant="secondary" onClick={onRetry}>
            Tekrar dene
          </Button>
        </div>
      )}
    </div>
  );
}