import { useEffect, useMemo, useState } from "react";

interface TimerState {
  secondsLeft: number;
  label: string; // "14:59"
  expired: boolean;
  urgency: "calm" | "warning" | "urgent"; // >5min, 5-2min, <2min
}

/**
 * Cronômetro único, baseado em reserved_until (horário do servidor),
 * nunca no relógio local isoladamente — evita divergência de fuso/hora do aparelho.
 */
export function useReservationTimer(reservedUntilIso: string | null): TimerState {
  const targetMs = useMemo(
    () => (reservedUntilIso ? new Date(reservedUntilIso).getTime() : null),
    [reservedUntilIso]
  );

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!targetMs) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [targetMs]);

  if (!targetMs) {
    return { secondsLeft: 0, label: "00:00", expired: true, urgency: "urgent" };
  }

  const secondsLeft = Math.max(0, Math.round((targetMs - now) / 1000));
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const label = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  let urgency: TimerState["urgency"] = "calm";
  if (secondsLeft <= 120) urgency = "urgent";
  else if (secondsLeft <= 300) urgency = "warning";

  return { secondsLeft, label, expired: secondsLeft <= 0, urgency };
}
