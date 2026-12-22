import type { ReactNode } from "react";

export function ListHeader({
  art,
  title,
  detail,
  actions,
}: {
  art: ReactNode;
  title: string;
  detail: string;
  actions: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end">
      <div className="size-44 shrink-0 overflow-hidden rounded-xl md:size-52">{art}</div>
      <div className="min-w-0">
        <h1 className="horizon text-balance break-words text-3xl md:text-5xl">{title}</h1>
        <p className="mt-3 text-sage">{detail}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">{actions}</div>
      </div>
    </header>
  );
}
