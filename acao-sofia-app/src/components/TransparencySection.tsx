import { useState } from "react";

const ITEMS = [
  "Cada número custa R$ 15.",
  "O prêmio é de R$ 250.",
  "O número fica reservado por 15 minutos.",
  "Somente pagamentos confirmados ficam vermelhos.",
  "Reservas não pagas voltam a ficar disponíveis.",
  "O sorteio acontece após todos os números serem pagos."
];

export function TransparencySection() {
  const [open, setOpen] = useState(true);

  return (
    <section className="px-4 sm:px-6" aria-labelledby="transparencia-heading">
      <div className="mx-auto max-w-page rounded-3xl border border-border bg-surface-soft p-5 sm:p-7">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="transparencia-conteudo"
          className="flex w-full items-center justify-between text-left"
        >
          <h2 id="transparencia-heading" className="font-display text-xl font-bold text-text-primary sm:text-2xl">
            Como funciona o sorteio?
          </h2>
          <span aria-hidden="true" className={`text-text-secondary transition-transform ${open ? "rotate-180" : ""}`}>
            ▾
          </span>
        </button>

        {open && (
          <ul id="transparencia-conteudo" className="mt-4 flex flex-col gap-2.5">
            {ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-text-secondary sm:text-base">
                <span aria-hidden="true" className="mt-0.5 text-purple">
                  •
                </span>
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
