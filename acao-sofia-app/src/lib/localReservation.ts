import { RESERVATION_STORAGE_KEY, type LocalReservation } from "./types";

/**
 * O banco é sempre a fonte oficial. sessionStorage serve só para
 * lembrar localmente número/token/código/prazo entre a ida e volta do WhatsApp.
 */
export function saveLocalReservation(reservation: LocalReservation): void {
  try {
    sessionStorage.setItem(RESERVATION_STORAGE_KEY, JSON.stringify(reservation));
  } catch {
    // sessionStorage indisponível (modo privado restrito) — segue sem persistir localmente
  }
}

export function loadLocalReservation(): LocalReservation | null {
  try {
    const raw = sessionStorage.getItem(RESERVATION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LocalReservation;
  } catch {
    return null;
  }
}

export function clearLocalReservation(): void {
  try {
    sessionStorage.removeItem(RESERVATION_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function getOrCreateReservationToken(): string {
  return crypto.randomUUID();
}
