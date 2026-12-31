import { AlertCircle, RotateCw } from 'lucide-react';

function ErrorState({ message, onRetry }) {
  return (
    <section
      role="alert"
      className="rounded-2xl border border-rose-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fdeaea] text-[#b4232c]">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-slate-900">
            Unable to load company data
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            The company dataset could not be loaded right now. Please try again.
          </p>
          {message && (
            <p className="mt-2 rounded-lg bg-[#fdeaea]/70 px-3 py-2 text-xs text-[#911c24] break-words">
              {message}
            </p>
          )}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#157364] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#105c50] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#157364] focus-visible:ring-offset-2"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default ErrorState;
