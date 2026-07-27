import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import type { RaffleNumberRow } from "../lib/types";

interface UseRaffleNumbersResult {
  numbers: RaffleNumberRow[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Fonte única dos 100 números. Busca o estado inicial e assina
 * Realtime para refletir reservas/pagamentos/expirações de qualquer
 * visitante instantaneamente, sem duplicar inscrições.
 */
export function useRaffleNumbers(): UseRaffleNumbersResult {
  const [numbers, setNumbers] = useState<RaffleNumberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const fetchNumbers = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from("raffle_numbers")
      .select("*")
      .order("number", { ascending: true });

    if (fetchError) {
      setError("Não foi possível carregar os números agora.");
    } else {
      setError(null);
      setNumbers((data as RaffleNumberRow[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchNumbers();

    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }

    const channel = supabase
      .channel("raffle_numbers_public")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "raffle_numbers" },
        (payload) => {
          setNumbers((prev) => {
            const updated = payload.new as RaffleNumberRow;
            if (!updated || typeof updated.number !== "number") return prev;
            const idx = prev.findIndex((n) => n.number === updated.number);
            if (idx === -1) return prev;
            const next = [...prev];
            next[idx] = updated;
            return next;
          });
        }
      )
      .subscribe();

    channelRef.current = channel;

    const handleRefresh = () => fetchNumbers();
    window.addEventListener("pageshow", handleRefresh);
    window.addEventListener("online", handleRefresh);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") fetchNumbers();
    });

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
      window.removeEventListener("pageshow", handleRefresh);
      window.removeEventListener("online", handleRefresh);
    };
  }, [fetchNumbers]);

  return { numbers, loading, error, refetch: fetchNumbers };
}
