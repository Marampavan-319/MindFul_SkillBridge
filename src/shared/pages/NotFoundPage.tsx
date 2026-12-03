import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 items-center px-5 py-16 sm:px-8">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-12">
        <p className="text-sm font-semibold text-primary">404 · NOT FOUND</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
          This page isn’t here yet.
        </h1>
        <p className="mt-3 text-slate-600">
          The requested route doesn’t exist in this starter application.
        </p>
        <Link
          className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          to="/"
        >
          Return home
        </Link>
      </div>
    </section>
  );
}
