import type { ReactNode } from "react";

interface Props {
  title: string;
  children: ReactNode;
}

export function Panel({ title, children }: Props) {
  return (
    <section className="rounded-3xl border border-neutral-900 bg-neutral-900/40 p-5 sm:p-6 space-y-4">
      <h2 className="text-lg font-medium">{title}</h2>
      {children}
    </section>
  );
}
