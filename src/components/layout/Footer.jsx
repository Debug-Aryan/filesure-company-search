function Footer() {
  return (
    <footer className="mt-14 border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>&copy; 2026 FileSure. All rights reserved.</p>
        <p className="sm:text-right">
          Company information is sourced from the supplied dataset and provided
          for identification purposes.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
