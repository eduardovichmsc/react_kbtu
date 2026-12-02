import type { ReactNode } from "react";

interface Props {
  title: string;
  subtitle: string;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthCard({ title, subtitle, footer, children }: Props) {
  return (
    <div className="max-w-md mx-auto py-6 sm:py-12">
      <div className="rounded-3xl border border-neutral-900 bg-neutral-900/40 p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-medium">{title}</h1>
          <p className="text-neutral-400">{subtitle}</p>
        </div>
        {children}
      </div>
      <p className="text-center text-sm text-neutral-400 mt-6">{footer}</p>
    </div>
  );
}
