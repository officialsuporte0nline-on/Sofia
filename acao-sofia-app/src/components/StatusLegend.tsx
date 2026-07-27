export function StatusLegend() {
  return (
    <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-text-secondary" aria-label="Legenda de status">
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true">🟢</span> Disponível
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true">🟡</span> Reservado
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true">🔴</span> Pago
      </li>
    </ul>
  );
}
