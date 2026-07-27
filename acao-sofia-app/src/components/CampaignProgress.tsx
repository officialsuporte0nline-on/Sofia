import type { RaffleNumberRow } from "../lib/types";

interface Props {
  numbers: RaffleNumberRow[];
  loading: boolean;
}

const PRICE_PER_NUMBER = 15;
const TOTAL_NUMBERS = 100;

export function CampaignProgress({ numbers, loading }: Props) {
  const paidCount = numbers.filter((n) => n.status === "paid").length;
  const reservedCount = numbers.filter((n) => n.status === "reserved").length;
  const availableCount = TOTAL_NUMBERS - paidCount - reservedCount;
  const confirmedAmount = paidCount * PRICE_PER_NUMBER;

  const paidPct = (paidCount / TOTAL_NUMBERS) * 100;
  const reservedPct = (reservedCount / TOTAL_NUMBERS) * 100;
  const availablePct = (availableCount / TOTAL_NUMBERS) * 100;

  if (loading) {
    return (
      <section className="px-4 sm:px-6">
        <div className="mx-auto max-w-page">
          <div className="skeleton h-40 rounded-3xl" />
        </div>
      </section>
    );
  }

  return (
    <section className="px-4 sm:px-6" aria-label="Progresso da ação">
      <div className="mx-auto max-w-page rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
              Valor confirmado arrecadado
            </p>
            <p className="font-display text-3xl font-extrabold text-text-primary sm:text-4xl">
              R$ {confirmedAmount.toLocaleString("pt-BR")}
            </p>
          </div>
          <p className="text-sm text-text-secondary">
            {paidCount} pagos • {reservedCount} reservados • {availableCount} disponíveis
          </p>
        </div>

        <div
          className="flex h-3 w-full overflow-hidden rounded-full bg-background-secondary"
          role="img"
          aria-label={`${availableCount} números disponíveis, ${reservedCount} reservados e ${paidCount} pagos, de um total de ${TOTAL_NUMBERS}.`}
        >
          {availablePct > 0 && (
            <div className="h-full transition-all" style={{ width: `${availablePct}%`, background: "var(--available)" }} />
          )}
          {reservedPct > 0 && (
            <div className="h-full transition-all" style={{ width: `${reservedPct}%`, background: "var(--reserved)" }} />
          )}
          {paidPct > 0 && (
            <div className="h-full transition-all" style={{ width: `${paidPct}%`, background: "var(--paid)" }} />
          )}
        </div>

        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-text-secondary">
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--available)" }} />
            Disponíveis
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--reserved)" }} />
            Reservados
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--paid)" }} />
            Pagos
          </li>
        </ul>
      </div>
    </section>
  );
}
