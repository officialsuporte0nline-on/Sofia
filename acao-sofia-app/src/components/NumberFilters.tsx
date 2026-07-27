import type { RaffleStatus } from "../lib/types";

export type NumberFilter = "all" | RaffleStatus;

const OPTIONS: { value: NumberFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "available", label: "Disponíveis" },
  { value: "reserved", label: "Reservados" },
  { value: "paid", label: "Pagos" }
];

interface Props {
  value: NumberFilter;
  onChange: (value: NumberFilter) => void;
}

export function NumberFilters({ value, onChange }: Props) {
  return (
    <div role="group" aria-label="Filtrar números" className="flex flex-wrap justify-center gap-2">
      {OPTIONS.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors " +
              (active
                ? "border-transparent cta-gradient text-text-light"
                : "border-border bg-surface text-text-secondary hover:border-purple/40 hover:text-text-primary")
            }
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
