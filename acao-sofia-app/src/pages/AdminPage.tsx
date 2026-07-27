import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabaseClient";
import { formatRaffleNumber } from "../lib/whatsapp";
import { useToast } from "../components/Toast";

interface AdminRow {
  number: number;
  status: "reserved" | "paid";
  reservation_code: string | null;
  reserved_at: string | null;
  reserved_until: string | null;
  paid_at: string | null;
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setErrorMsg("E-mail ou senha inválidos.");
    setLoading(false);
  };

  return (
    <div className="mx-auto mt-24 max-w-sm rounded-3xl border border-border bg-surface p-6 shadow-sm">
      <h1 className="font-display mb-1 text-xl font-bold text-text-primary">Painel administrativo</h1>
      <p className="mb-5 text-sm text-text-secondary">Acesso restrito à responsável pela ação.</p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label className="text-sm font-medium text-text-primary">
          E-mail
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border px-3 py-2 text-sm"
          />
        </label>
        <label className="text-sm font-medium text-text-primary">
          Senha
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border px-3 py-2 text-sm"
          />
        </label>
        {errorMsg && <p className="text-sm text-coral">{errorMsg}</p>}
        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-full cta-gradient px-4 py-2.5 text-sm font-semibold text-text-light disabled:opacity-60"
        >
          {loading ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}

function AdminDashboard() {
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyNumber, setBusyNumber] = useState<number | null>(null);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("admin_list_reservations");
    if (error) {
      showToast("Não foi possível carregar o painel.", "error");
    } else {
      setRows((data as AdminRow[]) ?? []);
    }
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    load();
    const channel = supabase
      .channel("raffle_admin_panel")
      .on("postgres_changes", { event: "*", schema: "public", table: "raffle_numbers" }, () => load())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [load]);

  const confirmPayment = async (row: AdminRow) => {
    if (!row.reservation_code) return;
    const ok = window.confirm(
      `Você confirma o recebimento do PIX de R$ 15 referente ao número ${formatRaffleNumber(
        row.number
      )} e ao código ${row.reservation_code}?`
    );
    if (!ok) return;

    setBusyNumber(row.number);
    const { data, error } = await supabase.rpc("confirm_raffle_payment", {
      p_number: row.number,
      p_reservation_code: row.reservation_code
    });
    setBusyNumber(null);

    if (error || !(data as { success: boolean }).success) {
      showToast("Não foi possível confirmar. Verifique o código e tente novamente.", "error");
    } else {
      showToast(`Número ${formatRaffleNumber(row.number)} confirmado como pago.`, "success");
      load();
    }
  };

  const releaseNumber = async (row: AdminRow) => {
    const ok = window.confirm(`Liberar o número ${formatRaffleNumber(row.number)} para outra pessoa?`);
    if (!ok) return;

    setBusyNumber(row.number);
    const { error } = await supabase.rpc("admin_release_number", { p_number: row.number });
    setBusyNumber(null);

    if (error) {
      showToast("Não foi possível liberar o número.", "error");
    } else {
      showToast(`Número ${formatRaffleNumber(row.number)} liberado.`, "success");
      load();
    }
  };

  const reservedRows = rows.filter((r) => r.status === "reserved");
  const paidRows = rows.filter((r) => r.status === "paid");

  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-text-primary">Painel administrativo</h1>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="rounded-full border border-border px-3.5 py-1.5 text-sm font-medium text-text-secondary hover:text-text-primary"
        >
          Sair
        </button>
      </div>

      {loading ? (
        <div className="skeleton h-40 rounded-2xl" />
      ) : (
        <>
          <section className="mb-8">
            <h2 className="mb-3 font-display text-lg font-bold text-text-primary">
              Reservados aguardando confirmação ({reservedRows.length})
            </h2>
            {reservedRows.length === 0 ? (
              <p className="text-sm text-text-secondary">Nenhum número reservado no momento.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {reservedRows.map((row) => (
                  <div
                    key={row.number}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4"
                  >
                    <div>
                      <p className="font-semibold text-text-primary">
                        Número {formatRaffleNumber(row.number)} • {row.reservation_code}
                      </p>
                      <p className="text-xs text-text-secondary">
                        Reservado às {row.reserved_at ? new Date(row.reserved_at).toLocaleTimeString("pt-BR") : "—"} •
                        {" "}Expira às {row.reserved_until ? new Date(row.reserved_until).toLocaleTimeString("pt-BR") : "—"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyNumber === row.number}
                        onClick={() => confirmPayment(row)}
                        className="rounded-full bg-available px-3.5 py-1.5 text-xs font-semibold text-text-light disabled:opacity-60"
                      >
                        Confirmar PIX
                      </button>
                      <button
                        type="button"
                        disabled={busyNumber === row.number}
                        onClick={() => releaseNumber(row)}
                        className="rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-text-secondary disabled:opacity-60"
                      >
                        Liberar número
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg font-bold text-text-primary">
              Pagos ({paidRows.length})
            </h2>
            {paidRows.length === 0 ? (
              <p className="text-sm text-text-secondary">Nenhum número pago ainda.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {paidRows.map((row) => (
                  <div key={row.number} className="rounded-xl border border-border bg-paid-soft p-3 text-center">
                    <p className="font-semibold text-text-primary">{formatRaffleNumber(row.number)}</p>
                    <p className="text-xs text-text-secondary">
                      {row.paid_at ? new Date(row.paid_at).toLocaleDateString("pt-BR") : "—"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (checking) return null;

  return (
    <div className="min-h-screen bg-background-secondary">
      {session ? <AdminDashboard /> : <LoginForm />}
    </div>
  );
}
