import type { ReactNode } from "react";

// The title of a screen, one line on what it is for, and an optional action on the right.
export function PageHeader({ title, children, action }: { title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
      <div className="max-w-[65ch] space-y-1">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {children && <p className="text-sm text-slate-600">{children}</p>}
      </div>
      {action}
    </div>
  );
}
