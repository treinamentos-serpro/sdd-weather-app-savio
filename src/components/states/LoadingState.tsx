export default function LoadingState() {
  return (
    <div
      aria-live="polite"
      aria-busy="true"
      className="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-white/5 py-16 text-center backdrop-blur-md"
      role="status"
    >
      <span
        aria-hidden="true"
        className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-accent-400"
      />
      <p className="text-white/70">Carregando o clima...</p>
    </div>
  );
}
