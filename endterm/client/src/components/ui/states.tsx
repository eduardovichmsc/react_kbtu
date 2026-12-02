import type { ReactNode } from "react";
import { OfflineNotice } from "./offline-notice";
import { Button } from "./button";

interface ErrorProps {
  error: Error;
  onRetry: () => void;
}

export function ErrorState({ error, onRetry }: ErrorProps) {
  if (!navigator.onLine) return <OfflineNotice onRetry={onRetry} />;

  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center space-y-3"
    >
      <p className="text-lg font-medium text-red-300">Что-то пошло не так</p>
      <p className="text-neutral-400">{error.message}</p>
      <Button variant="secondary" onClick={onRetry}>
        Повторить
      </Button>
    </div>
  );
}

interface EmptyProps {
  title: string;
  text?: string;
  action?: ReactNode;
}

export function EmptyState({ title, text, action }: EmptyProps) {
  return (
    <div className="rounded-2xl border border-dashed border-neutral-800 p-10 text-center space-y-3">
      <p className="text-lg font-medium">{title}</p>
      {text && <p className="text-neutral-400 max-w-md mx-auto">{text}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

const ALERT_STYLES = {
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
  error: "border-red-500/30 bg-red-500/10 text-red-200",
};

interface AlertProps {
  kind: "success" | "error";
  children: ReactNode;
}

export function Alert({ kind, children }: AlertProps) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-xl border px-4 py-3 text-sm ${ALERT_STYLES[kind]}`}
    >
      {children}
    </div>
  );
}
