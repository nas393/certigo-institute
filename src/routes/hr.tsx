import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Header } from "@/components/kredo/Header";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ShieldCheck, ShieldX, ShieldAlert, Upload, ArrowRight } from "lucide-react";
import { extractSerials, summariseChecks, type SerialCheck } from "@/lib/hr";
import { formatLongDate } from "@/lib/trust";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/hr")({
  head: () => ({
    meta: [
      { title: "Verify credentials on a CV — CERTIGO. for HR" },
      { name: "description", content: "Paste or upload a candidate CV. CERTIGO. detects claimed credentials, verifies each against the registry and flags revoked or unverified claims." },
      { property: "og:title", content: "CERTIGO. for HR — verify credentials on a CV" },
      { property: "og:description", content: "Detect, verify and flag credential claims on any candidate CV in seconds." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HrChecker,
});

type RegistryStats = { credentials: number; holders: number; issuers: number; verifications: number; verifications_7d: number };

function HrChecker() {
  const { t, locale } = useI18n();
  const [text, setText] = useState("");
  const [rows, setRows] = useState<SerialCheck[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState<RegistryStats | null>(null);

  async function loadStats() {
    const { data } = await supabase.rpc("public_stats");
    if (data) setStats(data as unknown as RegistryStats);
  }

  useEffect(() => { void loadStats(); }, []);


  async function run() {
    const serials = extractSerials(text);
    if (serials.length === 0) {
      toast.error(t("hr.noneFound"));
      setRows([]);
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.rpc("verify_serials", { _serials: serials });
    setBusy(false);
    if (error) { toast.error(/approved organisations|not authenticated/i.test(error.message) ? t("hr.approvedOnly") : t("hr.failed")); return; }
    setRows((data ?? []) as SerialCheck[]);
    // Each check is logged as a real verification event — refresh the live counters.
    await loadStats();
  }

  async function onFile(f: File | undefined) {
    if (!f) return;
    try {
      const content = await f.text();
      setText(content);
      toast.success(`${t("hr.loaded")} ${f.name}`);
    } catch {
      toast.error(t("hr.readFail"));
    }
  }

  const summary = rows ? summariseChecks(rows) : null;

  return (
    <div className="relative min-h-screen bg-background">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(20,83,45,0.12)_0%,rgba(20,83,45,0)_70%)]" />
      <Header />
      <div className="relative mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="font-mono text-[10px] uppercase tracking-[0.32em] text-emerald-700">◆ {t("hr.kicker")}</div>
        <h1 className="mt-3 font-display text-4xl font-black tracking-tighter sm:text-5xl">{t("hr.title")}</h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
          {t("hr.sub")}
        </p>

        {stats && (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4" data-testid="registry-stats">
            {[
              { n: stats.credentials, l: t("hr.s1") },
              { n: stats.holders, l: t("hr.s2") },
              { n: stats.verifications, l: t("hr.s3") },
              { n: stats.verifications_7d, l: t("hr.s4") },
            ].map((s) => (
              <div key={s.l} className="rounded-xl border border-border bg-card p-4 shadow-card">
                <div className="font-display text-2xl font-black tracking-tighter">{s.n}</div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">{s.l}</div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-card">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
            placeholder={t("hr.ph")}
            className="resize-y"
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button onClick={run} disabled={busy} className="min-h-[44px] bg-emerald-600 text-white hover:bg-emerald-700">
              {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : null}
              {busy ? t("hr.checking") : t("hr.check")}
            </Button>
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-border px-4 text-sm font-medium hover:border-foreground/40">
              <Upload className="h-4 w-4" /> Upload .txt CV
              <input type="file" accept=".txt,.md,text/plain" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
          </div>
        </div>

        {summary && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { n: summary.total, l: t("hr.r1") },
              { n: summary.active, l: t("hr.r2") },
              { n: summary.revoked, l: t("hr.r3") },
              { n: summary.unverified, l: t("hr.r4") },
            ].map((s) => (
              <div key={s.l} className="rounded-xl border border-border bg-card p-4 shadow-card">
                <div className="font-display text-2xl font-black tracking-tighter">{s.n}</div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">{s.l}</div>
              </div>
            ))}
          </div>
        )}

        {rows && rows.length > 0 && (
          <div className="mt-6 space-y-3">
            {rows.map((r) => (
              <div key={r.input} className="rounded-2xl border border-border bg-card p-5 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-mono text-xs uppercase tracking-[0.2em]">{r.input}</div>
                    <div className="mt-1 font-display text-lg font-extrabold tracking-tight">
                      {r.cert_title ?? t("hr.noMatch")}
                    </div>
                    <div className="mt-0.5 text-sm text-muted-foreground">
                      {r.found
                        ? `${r.recipient_name} · ${r.issuer_name} · ${t("hr.issued")} ${formatLongDate(r.issued_at ?? "", locale)}`
                        : t("hr.notExist")}
                    </div>
                  </div>
                  <span
                    className={
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.28em] " +
                      (r.status === "active"
                        ? "bg-emerald-600/10 text-emerald-700"
                        : r.status === "revoked"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-amber-500/10 text-amber-700")
                    }
                  >
                    {r.status === "active" ? <ShieldCheck className="h-3 w-3" /> : r.status === "revoked" ? <ShieldX className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                    {r.status}
                  </span>
                </div>
                {r.found && r.serial && (
                  <Link to="/verify/$id" params={{ id: r.serial }} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline">
                    {t("hr.open")} <ArrowRight className="rtl:rotate-180 h-3 w-3" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
