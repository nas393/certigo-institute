import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/kredo/Header";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { resolveRecipientName } from "@/lib/cert";
import { useCourseTranslation } from "@/lib/use-course-translation";
import { translateExamItems } from "@/lib/translate.functions";
import { useI18n } from "@/lib/i18n";
import { hasEnglishPack } from "@/content/lessons";

export const Route = createFileRoute("/_authenticated/exam/$slug")({
  head: ({ params }) => ({ meta: [{ title: `Exam · ${params.slug} — CERTIGO.` }] }),
  component: Exam,
});

type Item = { i: number; q: string; options: { j: number; text: string }[] };
type Start =
  | { status: "ok"; session_id: string; expires_at: string; time_limit_seconds?: number; items: Item[] }
  | { status: "wait"; next_allowed_at: string; attempts: number }
  | { status: "certified"; serial: string }
  | { status: "payment_required" }
  | { status: "lessons_required"; remaining: number }
  | { status: "mission_required" };

function Exam() {
  const { slug } = Route.useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [cert, setCert] = useState<any>(null);
  const [start, setStart] = useState<Start | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(t); }, []);
  const [submitting, setSubmitting] = useState(false);
  const { t, lang } = useI18n();
  const { translation, loading: translating } = useCourseTranslation(slug);

  useEffect(() => {
    supabase.from("certifications").select("id, slug, title, pass_score").eq("slug", slug).maybeSingle().then(async ({ data }) => {
      setCert(data);
      // No lessons yet means no exam yet: do not open a session for a course without content.
      if (!data || !hasEnglishPack(slug)) return;
      // The server shuffles questions and options for this attempt and enforces retake waits.
      const { data: st, error } = await supabase.rpc("start_exam", { _certification_id: data.id });
      if (error) { toast.error(error.message); return; }
      setStart(st as unknown as Start);
    });
  }, [slug]);

  // Translated text for this session's questions only, fetched once the course
  // translation (which caches the question text on the server) is ready.
  const [examTr, setExamTr] = useState<Record<number, { q: string; options: string[] }>>({});
  useEffect(() => {
    if (start?.status !== "ok" || !translation || lang === "en") { setExamTr({}); return; }
    let alive = true;
    translateExamItems({ data: { slug, lang: lang as "fr" | "es" | "pt" | "ar" } })
      .then((r) => { if (alive) setExamTr(r ?? {}); })
      .catch(() => { if (alive) setExamTr({}); });
    return () => { alive = false; };
  }, [start, translation, lang, slug]);

  // Items keep their original question (i) and option (j) indices, so translations still line up.
  const questions = useMemo(() => {
    if (start?.status !== "ok") return [];
    return start.items.map((it) => ({
      q: examTr[it.i]?.q ?? it.q,
      options: it.options.map((o) => examTr[it.i]?.options?.[o.j] ?? o.text),
    }));
  }, [start, examTr]);

  // Time limit: auto-submit what is answered when the clock reaches zero (the server allows 30 s grace).
  const expiresAt = start?.status === "ok" && start.expires_at ? Date.parse(start.expires_at) : null;
  useEffect(() => {
    if (expiresAt && now >= expiresAt && !submitting) void submit(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, expiresAt]);

  if (start?.status === "certified") {
    return (
      <div className="min-h-screen bg-background"><Header />
        <div className="mx-auto max-w-2xl px-5 py-16 text-center sm:px-8">
          <h1 className="font-display text-3xl font-black tracking-tighter">{t("exam.already")}</h1>
          <Button asChild className="mt-6 bg-emerald-600 text-white hover:bg-emerald-700">
            <Link to="/issued/$serial" params={{ serial: start.serial }}>{t("exam.viewCert")}</Link>
          </Button>
        </div>
      </div>
    );
  }
  if (start?.status === "mission_required") {
    return (
      <div className="min-h-screen bg-background"><Header />
        <div className="mx-auto max-w-2xl px-5 py-16 text-center sm:px-8">
          <h1 className="font-display text-3xl font-black tracking-tighter">{t("exam.missionFirst")}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {t("exam.missionText")}
          </p>
          <Button asChild className="mt-6 bg-emerald-600 text-white hover:bg-emerald-700">
            <Link to="/c/$slug/mission" params={{ slug }}>{t("exam.playMission")}</Link>
          </Button>
        </div>
      </div>
    );
  }
  if (start?.status === "lessons_required") {
    return (
      <div className="min-h-screen bg-background"><Header />
        <div className="mx-auto max-w-2xl px-5 py-16 text-center sm:px-8">
          <h1 className="font-display text-3xl font-black tracking-tighter">{t("exam.lessonsFirst")}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {t("exam.lessonsLeft").replace("{n}", String(start.remaining))}
          </p>
          <Button asChild className="mt-6 bg-emerald-600 text-white hover:bg-emerald-700">
            <Link to="/c/$slug" params={{ slug }}>{t("exam.continue")}</Link>
          </Button>
        </div>
      </div>
    );
  }
  if (start?.status === "payment_required") {
    return (
      <div className="min-h-screen bg-background"><Header />
        <div className="mx-auto max-w-2xl px-5 py-16 text-center sm:px-8">
          <h1 className="font-display text-3xl font-black tracking-tighter">{t("exam.unlockFirst")}</h1>
          <p className="mt-3 text-sm text-muted-foreground">{t("exam.unlockText")}</p>
          <Button asChild className="mt-6 bg-emerald-600 text-white hover:bg-emerald-700">
            <Link to="/c/$slug" params={{ slug }}>{t("exam.backCourse")}</Link>
          </Button>
        </div>
      </div>
    );
  }
  if (start?.status === "wait") {
    const when = new Date(start.next_allowed_at);
    return (
      <div className="min-h-screen bg-background"><Header />
        <div className="mx-auto max-w-2xl px-5 py-16 text-center sm:px-8">
          <h1 className="font-display text-3xl font-black tracking-tighter">{t("exam.nextSoon")}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {t("exam.retakeFrom")} <strong>{when.toLocaleString()}</strong>.
            {t("exam.retakeRule")}
          </p>
        </div>
      </div>
    );
  }

  if (cert && !hasEnglishPack(slug)) {
    return (
      <div className="min-h-screen bg-background"><Header />
        <div className="mx-auto max-w-2xl px-5 py-16 text-center sm:px-8">
          <h1 className="font-display text-3xl font-black tracking-tighter">{t("exam.notOpen")}</h1>
          <p className="mt-3 text-muted-foreground">{t("exam.notOpenText")}</p>
          <Button asChild variant="outline" className="mt-6"><Link to="/catalog">{t("auth.start")}</Link></Button>
        </div>
      </div>
    );
  }
  if (!cert || start?.status !== "ok") return <div className="grid min-h-screen place-items-center"><Loader2 className="animate-spin" /></div>;
  const left = expiresAt ? Math.max(0, Math.round((expiresAt - now) / 1000)) : 0;

  async function submit(timeUp = false) {
    if (!user || !cert || submitting) return;
    const total = questions.length;
    if (!timeUp && Object.keys(answers).length < total) {
      toast.error(t("exam.answerAll")); return;
    }
    setSubmitting(true);
    const { data: profile } = await supabase
      .from("profiles").select("display_name").eq("user_id", user.id).maybeSingle();
    const recipientName = resolveRecipientName({
      profileName: profile?.display_name,
      providerName:
        (user.user_metadata?.display_name as string | undefined) ??
        (user.user_metadata?.full_name as string | undefined) ??
        (user.user_metadata?.name as string | undefined),
      email: user.email,
    });

    if (start?.status !== "ok") return;
    const { data, error } = await supabase.rpc("submit_exam", {
      _session_id: start.session_id,
      _answers: answers,
      _recipient_name: recipientName,
    });
    if (error) {
      toast.error(error.message);
      setSubmitting(false);
      return;
    }
    const row: any = Array.isArray(data) ? data[0] : data;
    const score = row?.score ?? 0;
    if (!row?.passed || !row?.serial) {
      setSubmitting(false);
      toast.error(t("exam.failed").replace("{s}", String(score)).replace("{p}", String(cert.pass_score)));
      setAnswers({});
      const { data: st } = await supabase.rpc("start_exam", { _certification_id: cert.id });
      if (st) setStart(st as unknown as Start);
      return;
    }
    toast.success(t("exam.issued"));
    nav({ to: "/issued/$serial", params: { serial: row.serial } });
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="mx-auto max-w-2xl px-5 py-12 sm:px-8">
        <div className="font-mono text-[10px] uppercase tracking-[0.32em] text-muted-foreground">◆ {t("exam.kicker")}</div>
        <h1 className="mt-3 font-display text-4xl font-black tracking-tighter">{translation?.title ?? cert.title}</h1>
        {translating && (
          <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" /> {t("course.translating")}
          </p>
        )}
        <p className="mt-2 text-sm text-muted-foreground">{t("exam.meta").replace("{n}", String(questions.length)).replace("{p}", String(cert.pass_score))}{start.time_limit_seconds ? ` · ${Math.round(start.time_limit_seconds / 60)} min` : ""}</p>
        <div className={`sticky top-16 z-30 mt-4 rounded-lg border px-4 py-2 text-center font-mono text-sm backdrop-blur ${left <= 60 ? "border-red-500 bg-red-50/90 text-red-700" : "border-border bg-background/90"}`} aria-live="polite">
          {t("exam.timeLeft")} {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")} · {t("exam.zero")}
        </div>

        <div className="mt-8 space-y-6">
          {questions.map((q, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.32em] text-muted-foreground">Q{i + 1}</div>
              <div className="mt-2 font-medium">{q.q}</div>
              <div className="mt-3 space-y-2">
                {q.options.map((opt, j) => (
                  <button
                    key={j}
                    onClick={() => setAnswers({ ...answers, [i]: j })}
                    className={"block w-full rounded-md border px-3 py-2 text-start text-sm transition " + (answers[i] === j ? "border-emerald-600 bg-emerald-50 text-emerald-900" : "border-border hover:border-foreground/40")}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <Button onClick={() => submit()} disabled={submitting} className="mt-8 bg-emerald-600 text-white hover:bg-emerald-700">
          {submitting ? t("exam.issuing") : t("exam.submit")}
        </Button>
      </div>
    </div>
  );
}