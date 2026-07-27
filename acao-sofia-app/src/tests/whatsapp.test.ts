import { describe, expect, it } from "vitest";
import { createWhatsAppUrl, formatRaffleNumber, WHATSAPP_FALLBACK_URL } from "../lib/whatsapp";

describe("formatRaffleNumber", () => {
  it("formata números de um dígito com zero à esquerda", () => {
    expect(formatRaffleNumber(1)).toBe("01");
    expect(formatRaffleNumber(9)).toBe("09");
  });

  it("formata números de dois dígitos sem alteração", () => {
    expect(formatRaffleNumber(10)).toBe("10");
    expect(formatRaffleNumber(99)).toBe("99");
  });

  it("formata o número 100 corretamente", () => {
    expect(formatRaffleNumber(100)).toBe("100");
  });
});

describe("createWhatsAppUrl", () => {
  it("usa o telefone correto no formato internacional", () => {
    const url = createWhatsAppUrl(5, "SF-ABC123");
    expect(url.startsWith("https://wa.me/5541996569894?text=")).toBe(true);
  });

  it("inclui o número formatado e o código da reserva na mensagem", () => {
    const url = createWhatsAppUrl(7, "SF-XYZ789");
    const decoded = decodeURIComponent(url.split("text=")[1]);
    expect(decoded).toContain("número 07");
    expect(decoded).toContain("SF-XYZ789");
    expect(decoded).toContain("R$ 15");
  });

  it("nunca contém undefined ou null na URL final", () => {
    const url = createWhatsAppUrl(42, "SF-QWER12");
    expect(url).not.toContain("undefined");
    expect(url).not.toContain("null");
  });

  it("o fallback fixo aponta para o número correto e não depende de reserva", () => {
    expect(WHATSAPP_FALLBACK_URL).toContain("5541996569894");
    expect(WHATSAPP_FALLBACK_URL).not.toContain("undefined");
  });
});
