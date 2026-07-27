import { useMemo, useState } from "react";
import type { RaffleNumberRow } from "../lib/types";
import { NumberButton } from "./NumberButton";
import { NumberFilters, type NumberFilter } from "./NumberFilters";
import { StatusLegend } from "./StatusLegend";

interface Props {
  numbers: RaffleNumberRow[];
  loading: boolean;
  myNumber: number | null;
  processingNumber: number | null;
  onSelectNumber: (number: number) => void;
}

export function NumberGrid({ numbers, loading, myNumber, processingNumber, onSelectNumber }: Props) {
  const [filter, setFilter] = useState<NumberFilter>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return numbers;
    return numbers.filter((n) => n.status === filter);
  }, [numbers, filter]);

  return (
    <section id="escolher-numero" className="scroll-mt-20 px-4 sm:px-6" aria-labelledby="escolher-numero-heading">
      <div className="mx-auto max-w-page rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-8">
        <div className="mb-5 text-center">
          <h2 id="escolher-numero-heading" className="font-display text-2xl font-bold text-text-primary sm:text-3xl">
            Escolha seu número
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary sm:text-base">
            Selecione um número disponível. Ele ficará reservado por 15 minutos enquanto você
            realiza o Pix.
          </p>
        </div>

        <div className="mb-5 flex flex-col items-center gap-3">
          <StatusLegend />
          <NumberFilters value={filter} onChange={setFilter} />
        </div>

        {loading ? (
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 sm:gap-2.5 lg:grid-cols-10">
            {Array.from({ length: 40 }).map((_, i) => (
              <div key={i} className="skeleton h-11 rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-text-secondary">
            Nenhum número nesse filtro no momento.
          </p>
        ) : (
          <div
            className="grid grid-cols-5 gap-2 sm:grid-cols-8 sm:gap-2.5 lg:grid-cols-10"
            role="group"
            aria-label="Grade de números da ação"
          >
            {filtered.map((n) => (
              <NumberButton
                key={n.number}
                number={n.number}
                status={n.status}
                isMine={myNumber === n.number}
                isProcessing={processingNumber === n.number}
                onClick={onSelectNumber}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
