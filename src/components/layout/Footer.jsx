function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-0.5">
          <p className="font-semibold text-slate-700">FileSure Company Search</p>
          <p>Searches the supplied static company dataset.</p>
        </div>
        <p className="sm:text-right">
          Company information is provided for search and identification purposes.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
