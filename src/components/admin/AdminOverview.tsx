import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { money } from "@/components/checkout/Checkout";
import { Loader2 } from "lucide-react";

type Profile = { user_id: string; display_name: string | null; created_at: string };
type Enrol = { user_id: string; certification_id: string; created_at: string };
type Attempt = { user_id: string; certification_id: string; score: number; passed: boolean; created_at: string };
type Cert = { serial: string; user_id: string; certification_id: string; recipient_name: string; score: number; issued_at: string; revoked: boolean };
type Order = { id: string; user_id: string; kind: string; certification_id: string | null; total_cents: number; currency: string; status: string; provider: string | null; created_at: string; paid_at: string | null };
type Course = { id: string; slug: string; title: string };

/** Admin overview: real numbers from the database only (no estimates). Read-only. */
export function AdminOverview() {
  const [data, setData] = useState<{ profiles: Profile[]; enrol: Enrol[]; attempts: Attempt[]; certs: Cert[]; orders: Order[]; courses: Course[] } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const db = supabase as any; // generated types predate the orders table
      const [p, e, a, c, o, k] = await Promise.all([
        db.from("profiles").select("user_id, display_name, created_at").order("created_at", { ascending: false }),
        db.from("enrollments").select("user_id, certification_id, created_at"),
        db.from("attempts").select("user_id, certification_id, score, passed, created_at"),
        db.from("certificates").select("serial, user_id, certification_id, recipient_name, score, issued_at, revoked").order("issued_at", { ascending: false }),
        db.from("orders").select("id, user_id, kind, certification_id, total_cents, currency, status, provider, created_at, paid_at").order("created_at", { ascending: false }),
        db.from("certifications").select("id, slug, title"),
      ]);
      const first = [p, e, a, c, o, k].find((r: { error: { message: string } | null }) => r.error);
      if (first?.error) { setErr(first.error.message); return; }
      setData({ profiles: (p.data ?? []) as Profile[], enrol: (e.data ?? []) as Enrol[], attempts: (a.data ?? []) as Attempt[], certs: (c.data ?? []) as Cert[], orders: (o.data ?? []) as Order[], courses: (k.data ?? []) as Course[] });
    })();
  }, []);

  const courseName = useMemo(() => new Map((data?.courses ?? []).map((c) => [c.id, c])), [data]);
  const learners = useMemo(() => {
    if (!data) return [];
    return data.profiles.map((p) => {
      const at = data.attempts.filter((x) => x.user_id === p.user_id);
      const last = [...at.map((x) => x.created_at), ...data.enrol.filter((x) => x.user_id === p.user_id).map((x) => x.created_at)].sort().pop();
      return {
        ...p,
        enrolments: data.enrol.filter((x) => x.user_id === p.user_id).length,
        attempts: at.length,
        best: at.length ? Math.max(...at.map((x) => x.score)) : null,
        certs: data.certs.filter((x) => x.user_id === p.user_id && !x.revoked).length,
        last,
      };
    }).filter((l) => !q || (l.display_name ?? "").toLowerCase().includes(q.toLowerCase()));
  }, [data, q]);

  if (err) return <p className="text-sm text-destructive">Could not load the overview: {err}</p>;
  if (!data) return <div className="grid h-40 place-items-center"><Loader2 className="animate-spin" /></div>;

  const passed = data.attempts.filter((a) => a.passed).length;
  const paid = data.orders.filter((o) => o.status === "paid");
  const revenueByCur = paid.reduce<Record<string, number>>((m, o) => ((m[o.currency] = (m[o.currency] ?? 0) + o.total_cents), m), {});
  const tiles: Array<[string, string]> = [
    ["Learners", String(data.profiles.length)],
    ["Enrolments", String(data.enrol.length)],
    ["Exam attempts", String(data.attempts.length)],
    ["Pass rate", data.attempts.length ? `${Math.round((passed / data.attempts.length) * 100)}%` : "–"],
    ["Active certificates", String(data.certs.filter((c) => !c.revoked).length)],
    ["Revoked", String(data.certs.filter((c) => c.revoked).length)],
    ["Paid orders", String(paid.length)],
    ["Revenue", Object.entries(revenueByCur).map(([c, v]) => money(v, c)).join(" · ") || money(0, "USD")],
  ];

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map(([l, v]) => (
          <div key={l} className="rounded-xl border border-border p-4">
            <div className="text-xs text-muted-foreground">{l}</div>
            <div className="mt-1 text-2xl font-black">{v}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Revenue counts paid orders only. Test-mode orders are marked by their provider below.</p>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-lg font-extrabold">Learners</h2>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name" className="h-9 rounded-md border border-border bg-background px-3 text-sm" />
        </div>
        <div className="mt-3 overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr><th className="px-3 py-2 text-start">Name</th><th className="px-3 py-2 text-start">Joined</th><th className="px-3 py-2">Enrolled</th><th className="px-3 py-2">Attempts</th><th className="px-3 py-2">Best score</th><th className="px-3 py-2">Certificates</th><th className="px-3 py-2 text-start">Last activity</th></tr>
            </thead>
            <tbody>
              {learners.map((l) => (
                <tr key={l.user_id} className="border-t border-border">
                  <td className="px-3 py-2">{l.display_name || <span className="text-muted-foreground">No name set</span>}</td>
                  <td className="px-3 py-2 text-muted-foreground">{new Date(l.created_at).toLocaleDateString()}</td>
                  <td className="px-3 py-2 text-center">{l.enrolments}</td>
                  <td className="px-3 py-2 text-center">{l.attempts}</td>
                  <td className="px-3 py-2 text-center">{l.best === null ? "–" : `${l.best}%`}</td>
                  <td className="px-3 py-2 text-center">{l.certs}</td>
                  <td className="px-3 py-2 text-muted-foreground">{l.last ? new Date(l.last).toLocaleDateString() : "–"}</td>
                </tr>
              ))}
              {learners.length === 0 && <tr><td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">No learners match.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Accounts without a profile row (never finished sign-up) are not listed.</p>
      </section>

      <section>
        <h2 className="font-display text-lg font-extrabold">Certificates issued</h2>
        <div className="mt-3 overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr><th className="px-3 py-2 text-start">Number</th><th className="px-3 py-2 text-start">Holder</th><th className="px-3 py-2 text-start">Course</th><th className="px-3 py-2">Score</th><th className="px-3 py-2 text-start">Issued</th><th className="px-3 py-2">Status</th></tr>
            </thead>
            <tbody>
              {data.certs.map((c) => (
                <tr key={c.serial} className="border-t border-border">
                  <td className="px-3 py-2 font-mono text-xs"><Link to="/verify/$id" params={{ id: c.serial }} className="hover:underline">{c.serial}</Link></td>
                  <td className="px-3 py-2">{c.recipient_name}</td>
                  <td className="px-3 py-2">{courseName.get(c.certification_id)?.title ?? "–"}</td>
                  <td className="px-3 py-2 text-center">{c.score}%</td>
                  <td className="px-3 py-2 text-muted-foreground">{new Date(c.issued_at).toLocaleDateString()}</td>
                  <td className={"px-3 py-2 text-center text-xs font-semibold " + (c.revoked ? "text-destructive" : "text-emerald-700")}>{c.revoked ? "Revoked" : "Active"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">To revoke or restore a certificate, use Pricing &amp; credentials.</p>
      </section>

      <section>
        <h2 className="font-display text-lg font-extrabold">Orders</h2>
        {data.orders.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs text-muted-foreground">
                <tr><th className="px-3 py-2 text-start">Date</th><th className="px-3 py-2 text-start">Type</th><th className="px-3 py-2 text-start">Course</th><th className="px-3 py-2">Total</th><th className="px-3 py-2">Status</th><th className="px-3 py-2 text-start">Provider</th></tr>
              </thead>
              <tbody>
                {data.orders.map((o) => (
                  <tr key={o.id} className="border-t border-border">
                    <td className="px-3 py-2 text-muted-foreground">{new Date(o.created_at).toLocaleString()}</td>
                    <td className="px-3 py-2">{o.kind === "pass" ? "Monthly pass" : "Certificate"}</td>
                    <td className="px-3 py-2">{o.certification_id ? courseName.get(o.certification_id)?.title ?? "–" : "–"}</td>
                    <td className="px-3 py-2 text-center">{money(o.total_cents, o.currency)}</td>
                    <td className="px-3 py-2 text-center">{o.status}</td>
                    <td className="px-3 py-2 text-muted-foreground">{o.provider ?? "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
