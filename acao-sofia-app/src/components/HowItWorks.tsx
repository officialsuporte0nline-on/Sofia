const STEPS = [
  { icon: "👆", title: "Escolha um número disponível." },
  { icon: "💬", title: "Solicite o Pix pelo WhatsApp." },
  { icon: "✅", title: "Envie o comprovante para confirmar." }
];

export function HowItWorks() {
  return (
    <section className="px-4 sm:px-6" aria-labelledby="como-participar-heading">
      <div className="mx-auto max-w-page">
        <h2 id="como-participar-heading" className="mb-8 text-center font-display text-2xl font-bold text-text-primary sm:text-3xl">
          Como participar
        </h2>

        <ol className="relative flex flex-col gap-4 sm:flex-row sm:gap-6">
          {STEPS.map((step, idx) => (
            <li
              key={step.title}
              className="relative flex flex-1 items-start gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:flex-col sm:items-center sm:text-center"
            >
              {idx < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute right-[-14px] top-1/2 hidden h-px w-7 -translate-y-1/2 bg-border sm:block"
                />
              )}
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl"
                style={{ background: "var(--background-secondary)" }}
              >
                {step.icon}
              </span>
              <div>
                <p className="mb-0.5 text-xs font-semibold text-purple">Passo {idx + 1}</p>
                <p className="text-sm font-medium text-text-primary sm:text-base">{step.title}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
