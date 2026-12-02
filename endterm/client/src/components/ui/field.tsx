import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/utils/cn";

const controlClass =
  "w-full rounded-xl bg-neutral-900 border border-neutral-800 px-4 text-white placeholder:text-neutral-500 " +
  "transition-colors focus:outline-none focus:border-accent aria-[invalid=true]:border-red-500/70";

interface FieldProps {
  label: string;
  error?: string | null;
  hint?: string;
}

function Field({ label, error, hint, children }: FieldProps & { children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-sm text-neutral-300">{label}</span>
      {children}
      {error && (
        <span role="alert" className="block text-sm text-red-400">
          {error}
        </span>
      )}
      {hint && !error && <span className="block text-xs text-neutral-500">{hint}</span>}
    </label>
  );
}

export function Input({ label, error, hint, ...props }: FieldProps & ComponentProps<"input">) {
  return (
    <Field label={label} error={error} hint={hint}>
      <input aria-invalid={!!error} className={cn(controlClass, "h-11")} {...props} />
    </Field>
  );
}

export function Textarea({
  label,
  error,
  hint,
  ...props
}: FieldProps & ComponentProps<"textarea">) {
  return (
    <Field label={label} error={error} hint={hint}>
      <textarea
        aria-invalid={!!error}
        className={cn(controlClass, "py-3 min-h-24 resize-y")}
        {...props}
      />
    </Field>
  );
}

export function Select({ label, error, hint, ...props }: FieldProps & ComponentProps<"select">) {
  return (
    <Field label={label} error={error} hint={hint}>
      <select
        aria-invalid={!!error}
        className={cn(controlClass, "h-11 pr-8 cursor-pointer")}
        {...props}
      />
    </Field>
  );
}
