import { Building2 } from 'lucide-react';

function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-16 text-slate-900">
      <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-600/15">
          <Building2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          FileSure Company Search
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Find registered companies with confidence.
        </p>
      </section>
    </main>
  );
}

export default App;
