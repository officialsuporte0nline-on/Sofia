import { beforeEach, describe, expect, it } from "vitest";
import {
  clearLocalReservation,
  loadLocalReservation,
  saveLocalReservation
} from "../lib/localReservation";
import type { LocalReservation } from "../lib/types";

describe("localReservation", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("retorna null quando não há reserva salva", () => {
    expect(loadLocalReservation()).toBeNull();
  });

  it("salva e recupera uma reserva corretamente", () => {
    const reservation: LocalReservation = {
      number: 12,
      token: "token-123",
      reservationCode: "SF-ABC123",
      reservedUntil: new Date().toISOString()
    };
    saveLocalReservation(reservation);
    expect(loadLocalReservation()).toEqual(reservation);
  });

  it("remove a reserva ao chamar clearLocalReservation", () => {
    saveLocalReservation({
      number: 3,
      token: "t",
      reservationCode: "SF-000000",
      reservedUntil: new Date().toISOString()
    });
    clearLocalReservation();
    expect(loadLocalReservation()).toBeNull();
  });
});
