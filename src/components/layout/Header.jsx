function Header() {
  return (
    <header className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <svg
            viewBox="0 0 32 32"
            className="h-7 w-7 shrink-0"
            aria-hidden="true"
          >
            <path
              d="M5 26V14.5l4.5-2V26H5Z"
              fill="#157364"
            />
            <path
              d="M11 26V9.5l7.5-3.5V26H11Z"
              fill="#1e293b"
            />
            <rect x="13.5" y="11" width="2" height="2" rx="0.4" fill="#e2e8f0" />
            <rect x="13.5" y="15" width="2" height="2" rx="0.4" fill="#e2e8f0" />
            <rect x="13.5" y="19" width="2" height="2" rx="0.4" fill="#e2e8f0" />
            <path
              d="M20 26V13l6.5 2.5V26H20Z"
              fill="#157364"
            />
            <rect x="22" y="16" width="1.8" height="2" rx="0.4" fill="#d4e9e4" />
            <rect x="22" y="20" width="1.8" height="2" rx="0.4" fill="#d4e9e4" />
            <rect x="3" y="25.5" width="26" height="1.5" rx="0.75" fill="#0f172a" opacity="0.18" />
          </svg>
          <span className="truncate text-[17px] font-bold tracking-tight text-slate-900">
            FileSure
          </span>
        </div>

        <nav aria-label="Primary" className="flex h-full items-center">
          <div className="relative flex h-full items-center px-1">
            <span className="text-sm font-semibold text-slate-900">
              Company Search
            </span>
            <span
              className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#dbe8e5]"
              aria-hidden="true"
            />
            <span
              className="absolute bottom-[-3px] left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#157364] ring-2 ring-white"
              aria-hidden="true"
            />
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Header;
