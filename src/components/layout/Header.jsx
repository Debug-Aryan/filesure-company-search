import { Building2 } from 'lucide-react';

function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Building2 className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <span className="truncate text-base font-semibold tracking-tight text-slate-900">
            FileSure
          </span>
        </div>

        <nav aria-label="Primary">
          <span className="inline-flex items-center border-b-2 border-blue-700 py-1 text-sm font-medium text-blue-700">
            Company Search
          </span>
        </nav>
      </div>
    </header>
  );
}

export default Header;
