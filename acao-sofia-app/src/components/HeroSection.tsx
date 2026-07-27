export function HeroSection() {
  const scrollToGrid = () => {
    document.getElementById("escolher-numero")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="relative overflow-hidden px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
      <div
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--magenta), transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full opacity-25 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--purple), transparent 70%)", animationDelay: "-6s" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full opacity-20 blur-2xl"
        style={{ background: "radial-gradient(circle, var(--orange), transparent 70%)" }}
      />

      <div className="relative mx-auto flex max-w-page flex-col items-center text-center">
        <span className="animate-fade-up mb-5 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold tracking-wide text-text-secondary">
          <span aria-hidden="true">💛</span> AÇÃO SOLIDÁRIA • CURITIBA
        </span>

        <h1
          className="animate-fade-up font-display max-w-xl text-4xl font-extrabold leading-[1.08] text-text-primary sm:text-5xl"
          style={{ animationDelay: "0.05s" }}
        >
          Ajude a Sofia Di Santi
        </h1>

        <p
          className="animate-fade-up mt-5 max-w-md text-base leading-relaxed text-text-secondary sm:text-lg"
          style={{ animationDelay: "0.1s" }}
        >
          Sofia sofreu um acidente de moto e esta ação foi criada para ajudar com os prejuízos
          deixados por esse momento.
        </p>

        <p
          className="animate-fade-up mt-4 max-w-md text-base font-medium text-text-primary"
          style={{ animationDelay: "0.15s" }}
        >
          Um pequeno gesto pode ajudar a Sofia a superar os prejuízos deixados pelo acidente.
        </p>

        <div
          className="animate-fade-up mt-7 rounded-2xl border border-border bg-surface px-5 py-3 shadow-sm"
          style={{ animationDelay: "0.2s" }}
        >
          <p className="font-display text-lg font-bold text-text-primary sm:text-xl">
            Com apenas R$ 15, você já pode ajudar.
          </p>
        </div>

        <button
          type="button"
          onClick={scrollToGrid}
          className="animate-fade-up animate-pulse-cta mt-8 rounded-full cta-gradient px-8 py-4 text-base font-bold text-text-light shadow-lg transition-transform hover:scale-[1.03] active:scale-95"
          style={{ animationDelay: "0.25s" }}
        >
          Escolher meu número e ajudar
        </button>

        <p
          className="animate-fade-up mt-4 text-sm text-text-secondary"
          style={{ animationDelay: "0.3s" }}
        >
          Prêmio de R$ 250 • Sorteio após todos os números serem pagos
        </p>
      </div>
    </section>
  );
}
