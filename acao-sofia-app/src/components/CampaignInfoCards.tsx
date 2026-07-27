interface InfoCard {
  icon: string;
  title: string;
  value: string;
}

const CARDS: InfoCard[] = [
  { icon: "💰", title: "Valor por número", value: "R$ 15" },
  { icon: "🏆", title: "Prêmio do sorteio", value: "R$ 250" },
  { icon: "🔢", title: "Total de números", value: "100" },
  { icon: "⏱️", title: "Tempo de reserva", value: "15 minutos" }
];

export function CampaignInfoCards() {
  return (
    <section className="px-4 sm:px-6" aria-label="Informações da ação">
      <div className="mx-auto grid max-w-page grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {CARDS.map((card) => (
          <div
            key={card.title}
            className="flex min-h-[112px] flex-col justify-between rounded-2xl border border-border bg-surface p-4 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md sm:min-h-[128px] sm:p-5"
          >
            <span aria-hidden="true" className="text-2xl">
              {card.icon}
            </span>
            <div>
              <p className="text-xs font-medium text-text-secondary sm:text-sm">{card.title}</p>
              <p className="font-display text-lg font-bold text-text-primary sm:text-xl">{card.value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
