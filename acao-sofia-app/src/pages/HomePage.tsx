import { useCallback, useEffect, useState } from "react";
import { Header } from "../components/Header";
import { HeroSection } from "../components/HeroSection";
import { CampaignInfoCards } from "../components/CampaignInfoCards";
import { CampaignProgress } from "../components/CampaignProgress";
import { NumberGrid } from "../components/NumberGrid";
import { ActiveReservationCard } from "../components/ActiveReservationCard";
import { HowItWorks } from "../components/HowItWorks";
import { TransparencySection } from "../components/TransparencySection";
import { Footer } from "../components/Footer";
import { useToast } from "../components/Toast";
import { useRaffleNumbers } from "../hooks/useRaffleNumbers";
import { supabase } from "../lib/supabaseClient";
import { createWhatsAppUrl } from "../lib/whatsapp";
import {
  clearLocalReservation,
  getOrCreateReservationToken,
  loadLocalReservation,
  saveLocalReservation
} from "../lib/localReservation";
import type { LocalReservation, ReserveResult } from "../lib/types";

export function HomePage() {
  const { numbers, loading, refetch } = useRaffleNumbers();
  const { showToast } = useToast();
  const [reservation, setReservation] = useState<LocalReservation | null>(() => loadLocalReservation());
  const [processingNumber, setProcessingNumber] = useState<number | null>(null);

  // Limpeza segura de reservas vencidas ao carregar / voltar do WhatsApp
  useEffect(() => {
    supabase.rpc("release_expired_reservations").catch(() => {
      /* melhor esforço — cron cuida disso de qualquer forma */
    });
  }, []);

  // Se a reserva local não bate mais com o estado real do número (ex: expirou
  // em outra aba, ou foi paga), remove localmente.
  useEffect(() => {
    if (!reservation) return;
    const current = numbers.find((n) => n.number === reservation.number);
    if (!current) return;
    if (current.status === "paid") {
      clearLocalReservation();
      setReservation(null);
      showToast("Esse número já foi pago.", "info");
    } else if (current.status === "available") {
      clearLocalReservation();
      setReservation(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numbers]);

  const handleSelectNumber = useCallback(
    async (number: number) => {
      if (processingNumber !== null) return;
      setProcessingNumber(number);

      try {
        const token = getOrCreateReservationToken();
        const { data, error } = await supabase.rpc("reserve_raffle_number", {
          p_number: number,
          p_reservation_token: token
        });

        if (error) {
          showToast("Não foi possível reservar agora. Verifique sua conexão.", "error");
          return;
        }

        const result = data as ReserveResult;

        if (!result.success) {
          if (result.code === "already_reserved") {
            showToast("Esse número acabou de ser reservado. Escolha outro.", "error");
          } else if (result.code === "already_paid") {
            showToast("Esse número já foi pago.", "error");
          } else {
            showToast("Não foi possível reservar agora. Verifique sua conexão.", "error");
          }
          refetch();
          return;
        }

        const localRes: LocalReservation = {
          number: result.number!,
          token,
          reservationCode: result.reservation_code!,
          reservedUntil: result.reserved_until!
        };
        saveLocalReservation(localRes);
        setReservation(localRes);
        showToast("Número reservado por 15 minutos.", "success");

        const whatsappUrl = createWhatsAppUrl(result.number!, result.reservation_code!);
        window.location.assign(whatsappUrl);
      } catch {
        showToast("Não foi possível reservar agora. Verifique sua conexão.", "error");
      } finally {
        setProcessingNumber(null);
      }
    },
    [processingNumber, refetch, showToast]
  );

  const handleRelease = useCallback(async () => {
    if (!reservation) return;
    try {
      await supabase.rpc("release_my_reservation", {
        p_number: reservation.number,
        p_reservation_token: reservation.token
      });
    } finally {
      clearLocalReservation();
      setReservation(null);
      refetch();
    }
  }, [reservation, refetch]);

  const handleExpire = useCallback(() => {
    clearLocalReservation();
    setReservation(null);
    showToast("O prazo terminou e o número voltou a ficar disponível.", "info");
    refetch();
  }, [refetch, showToast]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <div className="flex flex-col gap-10 pb-16 sm:gap-14">
          <CampaignInfoCards />
          <CampaignProgress numbers={numbers} loading={loading} />
          <NumberGrid
            numbers={numbers}
            loading={loading}
            myNumber={reservation?.number ?? null}
            processingNumber={processingNumber}
            onSelectNumber={handleSelectNumber}
          />
          <HowItWorks />
          <TransparencySection />
        </div>
      </main>
      <Footer />

      {reservation && (
        <ActiveReservationCard reservation={reservation} onRelease={handleRelease} onExpire={handleExpire} />
      )}
    </div>
  );
}
