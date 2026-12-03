import { Link, Outlet } from "react-router-dom";

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-outline-variant bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center px-5 py-4 sm:px-8">
          <Link
            aria-label="SkillBridge home"
            className="inline-flex items-center gap-2.5 rounded-md text-on-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            to="/"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-sm font-bold text-white">
              S
            </span>
            <span className="text-base font-semibold tracking-tight">
              SkillBridge
            </span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>

      <footer className="border-t border-outline-variant bg-white">
        <div className="mx-auto w-full max-w-6xl px-5 py-5 text-sm text-on-surface-variant sm:px-8">
          Learn together. Grow together.
        </div>
      </footer>
    </div>
  );
}
