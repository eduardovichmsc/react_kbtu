import { cn } from "@/utils/cn";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Загрузка"
      className={cn(
        "inline-block size-6 rounded-full border-2 border-current border-t-transparent animate-spin",
        className,
      )}
    />
  );
}

export function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-neutral-400">
      <Spinner className="size-8 text-accent" />
      <span className="text-sm">Загрузка…</span>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-2xl bg-neutral-900/60 border border-neutral-900 overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-neutral-800/60" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-1/3 bg-neutral-800 rounded" />
        <div className="h-4 w-4/5 bg-neutral-800 rounded" />
        <div className="h-4 w-1/2 bg-neutral-800 rounded" />
      </div>
    </div>
  );
}
