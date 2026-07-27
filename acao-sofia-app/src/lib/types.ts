export type RaffleStatus = "available" | "reserved" | "paid";

export interface RaffleNumberRow {
  number: number;
  status: RaffleStatus;
  reserved_at: string | null;
  reserved_until: string | null;
  reservation_code: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReserveResult {
  success: boolean;
  code:
    | "reserved"
    | "already_reserved"
    | "already_paid"
    | "invalid_number"
    | "invalid_token"
    | "server_error";
  number?: number;
  reservation_code?: string;
  reserved_until?: string;
  server_now?: string;
}

export interface ReleaseResult {
  success: boolean;
  code: "released" | "reserved" | "already_paid" | "invalid_number" | "invalid_token" | "server_error";
  number?: number;
}

export interface LocalReservation {
  number: number;
  token: string;
  reservationCode: string;
  reservedUntil: string;
}

export const RESERVATION_STORAGE_KEY = "sofia-raffle:reservation";
