import { useEffect, useState } from "react";
import { useReservationTimer } from "../hooks/useReservationTimer";
import { createWhatsAppUrl, formatRaffleNumber } from "../lib/whatsapp";
import type { LocalReservation } from "../lib/types";
import { useToast } from "./Toast";

interface Props {
  reservation: LocalReservation;
  onRelease: () => void;
  onExpire: () => void;
}

const URGENCY_STYLES: Record<string, string> = {
  calm: "text-purple",
  warning: "text-reserved",
  urgent: "text-coral"
};

export function ActiveReservationCard({ reservation, onRelease, onExpire }: Props) {
  const timer = useReservationTimer(reservation.reservedUntil);
  const { showToast } = useToast();
  const [expanded, setExpanded] = useState(true);
  const [confirmingRelease, setConfirmingRelease] = useState(false);

  useEffect(() => {
    if (timer.expired) {
      onExpire();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.expired]);

  if (timer.expired) {
    return null;
  }

  const message =
    `Olá! Quero garantir minha participação no sorteio e contribuir com a ação da Sofia.\n\n` +
    `Reservei o número ${formatRaffleNumber(reservation.number)} por 15 minutos.\n` +
    `Código da reserva: ${reservation.reservationCode}\n\n` +
    `Pode me enviar a chave PIX para realizar o pagamento de R$ 15?\n\n` +
    `Após o pagamento, vou enviar o comprovante por aqui para confirmar meu número.`;

  const reopenWhatsApp = () => {
    window.location.assign(createWhatsAppUrl(reservation.number, reservation.reservationCode));
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message);
      showToast("Mensagem copiada.", "success");
    } catch {
      showToast("Não foi possível copiar. Copie manualmente pelo WhatsApp.", "error");
    }
  };

  return (
    <div
      className="animate-pop-in fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_30px_rgba(16,32,68,0.08)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[340px] sm:rounded-3xl sm:border sm:pb-5"
      role="region"
      aria-label="Sua reserva ativa"
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="mb-2 flex w-full items-center justify-between text-left sm:hidden"
        aria-expanded={expanded}
      >
        <span className="text-sm font-semibold text-text-primary">Seu número está reservado</span>
        <span aria-hidden="true" className="text-text-secondary">
          {expanded ? "▾" : "▴"}
        </span>
      </button>

      {expanded && (
        <div className="mx-auto max-w-page">
          <p className="hidden text-sm font-semibold text-text-primary sm:block">
            Seu número está reservado
          </p>

          <div className="mt-2 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-text-secondary">
                Número <span className="font-semibold text-text-primary">{formatRaffleNumber(reservation.number)}</span> •{" "}
                Código <span className="font-semibold text-text-primary">{reservation.reservationCode}</span>
              </p>
              <p className="text-xs text-text-secondary">Valor: R$ 15</p>
            </div>
            <div
              className={`font-display text-2xl font-extrabold tabular-nums ${URGENCY_STYLES[timer.urgency]}`}
              aria-live="polite"
            >
              {timer.label}
            </div>
          </div>

          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-background-secondary">
            <div
              className={`h-full rounded-full transition-all ${
                timer.urgency === "urgent" ? "bg-coral" : timer.urgency === "warning" ? "bg-reserved" : "bg-purple"
              }`}
              style={{ width: `${Math.max(2, (timer.secondsLeft / 900) * 100)}%` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={reopenWhatsApp}
              className="flex-1 rounded-full cta-gradient px-4 py-2.5 text-sm font-semibold text-text-light transition-transform hover:scale-[1.02] active:scale-95"
            >
              Abrir WhatsApp novamente
            </button>
            <button
              type="button"
              onClick={copyMessage}
              className="flex-1 rounded-full border border-border bg-surface-soft px-4 py-2.5 text-sm font-semibold text-text-primary transition-colors hover:border-purple/40"
            >
              Copiar mensagem
            </button>
          </div>

          {confirmingRelease ? (
            <div className="mt-3 rounded-xl border border-border bg-background-secondary p-3 text-center">
              <p className="mb-2 text-xs text-text-secondary">
                Deseja liberar o número {formatRaffleNumber(reservation.number)} para outra pessoa?
              </p>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingRelease(false);
                    onRelease();
                  }}
                  className="rounded-full bg-coral px-3.5 py-1.5 text-xs font-semibold text-text-light"
                >
                  Sim, liberar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingRelease(false)}
                  className="rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-text-secondary"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingRelease(true)}
              className="mt-3 w-full text-center text-xs font-medium text-text-secondary underline decoration-dotted hover:text-coral"
            >
              Liberar meu número
            </button>
          )}
        </div>
      )}
    </div>
  );
}
