import { formatRaffleNumber } from "../lib/whatsapp";
import type { RaffleStatus } from "../lib/types";

interface Props {
  number: number;
  status: RaffleStatus;
  isMine: boolean;
  isProcessing: boolean;
  onClick: (number: number) => void;
}

const STATUS_CLASSES: Record<RaffleStatus, string> = {
  available:
    "bg-available text-text-light hover:bg-available-hover hover:-translate-y-0.5 shadow-sm cursor-pointer",
  reserved: "bg-reserved-soft text-text-primary border border-reserved cursor-not-allowed",
  paid: "bg-paid text-text-light cursor-not-allowed"
};

export function NumberButton({ number, status, isMine, isProcessing, onClick }: Props) {
  const formatted = formatRaffleNumber(number);
  const disabled = status !== "available" || isProcessing;

  const statusLabel =
    status === "available"
      ? `Número ${formatted} disponível`
      : status === "reserved"
      ? isMine
        ? `Número ${formatted} reservado por você`
        : `Número ${formatted} reservado`
      : `Número ${formatted} pago`;

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={statusLabel + (status === "available" ? ". Toque para reservar." : "")}
      aria-live={isProcessing ? "polite" : undefined}
      onClick={() => onClick(number)}
      className={
        "relative flex h-11 min-h-[44px] w-full min-w-[44px] items-center justify-center rounded-xl text-sm font-bold transition-all duration-150 active:scale-90 " +
        STATUS_CLASSES[status] +
        (isProcessing ? " opacity-60" : "") +
        (isMine && status === "reserved" ? " ring-2 ring-purple ring-offset-1" : "")
      }
    >
      {isProcessing ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        <>
          <span>{formatted}</span>
          {status === "reserved" && (
            <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 text-xs">
              🕒
            </span>
          )}
          {status === "paid" && (
            <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 text-xs">
              ✓
            </span>
          )}
        </>
      )}
    </button>
  );
}
