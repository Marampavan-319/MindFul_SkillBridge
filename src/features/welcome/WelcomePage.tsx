export function WelcomePage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 items-center px-5 py-16 sm:px-8">
      <div className="w-full rounded-xl border border-outline-variant bg-white p-7 shadow-sm sm:p-12">
        <p className="mb-4 inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary">
          THE SKILL-SHARING COMMUNITY
        </p>
        <h1 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-on-surface sm:text-4xl">
          A space to share what you know — and learn what’s next.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-on-surface-variant">
          Welcome to SkillBridge. The application foundation is ready; the
          platform experience is being built next.
        </p>
      </div>
    </section>
  );
}
