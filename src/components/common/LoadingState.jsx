import { Loader2 } from 'lucide-react';

function LoadingState() {
  return (
    <section
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-white px-6 py-16 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <Loader2
        className="h-7 w-7 animate-spin text-[#157364]"
        aria-hidden="true"
      />
      <h2 className="mt-4 text-sm font-semibold text-slate-900">
        Loading company records…
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Preparing the directory for search and filtering.
      </p>
    </section>
  );
}

export default LoadingState;
