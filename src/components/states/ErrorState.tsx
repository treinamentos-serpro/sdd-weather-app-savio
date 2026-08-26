export interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      aria-live="assertive"
      className="flex flex-col items-center gap-4 rounded-xl border border-red-300/20 bg-red-400/10 py-12 text-center backdrop-blur-md"
      role="alert"
    >
      <span aria-hidden="true" className="text-4xl">
        !
      </span>
      <p className="max-w-md text-white/85">{message}</p>
      <button
        className="rounded-lg bg-accent-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-2 focus:ring-offset-night-900"
        onClick={onRetry}
        type="button"
      >
        Tentar novamente
      </button>
    </div>
  );
}
