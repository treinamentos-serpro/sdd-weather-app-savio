export interface EmptyStateProps {
  title: string;
  hint?: string;
}

export default function EmptyState({ title, hint }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 py-12 text-center backdrop-blur-md">
      <span aria-hidden="true" className="text-4xl">
        ?
      </span>
      <h2 className="max-w-prose break-words text-lg font-semibold text-white">{title}</h2>
      {hint && <p className="max-w-prose break-words text-sm text-white/70">{hint}</p>}
    </div>
  );
}
