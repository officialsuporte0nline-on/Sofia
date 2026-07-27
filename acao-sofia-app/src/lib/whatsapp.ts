const WHATSAPP_NUMBER =
  (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? "5541996569894";

// Fallback fixo fornecido como referência — usado apenas como contato geral
// de última instância (ex: erro inesperado sem número/código disponíveis).
// Nunca deve ser usado para contornar uma falha de reserva.
export const WHATSAPP_FALLBACK_URL =
  `https://wa.me/${WHATSAPP_NUMBER}?text=` +
  encodeURIComponent(
    "Olá! Quero garantir minha participação no sorteio e contribuir com a ação da Sofia. Pode me enviar a chave PIX para realizar o pagamento?"
  );

export function formatRaffleNumber(numero: number): string {
  return String(numero).padStart(2, "0");
}

/**
 * Função única usada por todos os 100 números — nunca gerar 100 links manualmente.
 * Só deve ser chamada depois que o servidor confirmou a reserva.
 */
export function createWhatsAppUrl(numero: number, reservationCode: string): string {
  const numeroFormatado = formatRaffleNumber(numero);

  const mensagem =
    `Olá! Quero garantir minha participação no sorteio e contribuir com a ação da Sofia.\n\n` +
    `Reservei o número ${numeroFormatado} por 15 minutos.\n` +
    `Código da reserva: ${reservationCode}\n\n` +
    `Pode me enviar a chave PIX para realizar o pagamento de R$ 15?\n\n` +
    `Após o pagamento, vou enviar o comprovante por aqui para confirmar meu número.`;

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensagem)}`;
}
