import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/kredo/Header";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { formatPrice } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, ShieldCheck, Loader2, Check, BookOpen, QrCode } from "lucide-react";
import { normalizeModules } from "@/components/course/SkillsMap";
import { Footer } from "@/components/saas/Footer";
import { lessonLabels } from "@/lib/lesson-i18n";
import { LessonList } from "@/components/course/LessonList";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { useCourseTranslation } from "@/lib/use-course-translation";
import { CheckoutPanel, useCheckoutInfo, money } from "@/components/checkout/Checkout";
import { loadLessonPack, hasEnglishPack, type LessonPack } from "@/content/lessons";

export const Route = createFileRoute("/c/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug} — CERTIGO.` },
      { name: "description", content: "Learn the essentials free, then prove it with a verified CERTIGO. certificate exam." },
    ],
  }),
  component: CertDetail,
});

function CertDetail() {
  const { slug } = Route.useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [c, setC] = useState<any>(null);
  const [enrolled, setEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const { t, lang } = useI18n();
  const { translation, loading: translating, error: translateError } = useCourseTranslation(slug);
  const { info, reload: reloadAccess } = useCheckoutInfo(c?.id);
  const [pack, setPack] = useState<LessonPack | null>(null);
  const [hasMission, setHasMission] = useState(false);
  useEffect(() => { (supabase.rpc as any)("mission_info", { _slug: slug }).then(({ data }: any) => setHasMission(!!data)); }, [slug]);
  const [related, setRelated] = useState<Array<{ slug: string; title: string; summary: string }>>([]);
  useEffect(() => {
    if (!c?.category) return;
    supabase.from("certifications").select("slug, title, summary").eq("category", c.category).neq("slug", slug).order("title").limit(3)
      .then(({ data }) => setRelated(((data ?? []) as any[]).filter((r) => hasEnglishPack(r.slug))));
  }, [c?.category, slug]);
  // Courses without lesson text stay visible by link but cannot be studied or examined yet.
  const ready = hasEnglishPack(slug);
  useEffect(() => { void loadLessonPack(slug, lang).then(setPack); }, [slug, lang]);

  useEffect(() => {
    supabase.from("certifications").select("id, slug, title, issuer_name, category, summary, skills, question_count, pass_score, created_at, created_by, modules, price_cents").eq("slug", slug).maybeSingle().then(({ data }) => setC(data));
  }, [slug]);

  useEffect(() => {
    if (!user || !c?.id) { setEnrolled(false); return; }
    supabase.from("enrollments").select("id").eq("user_id", user.id).eq("certification_id", c.id).maybeSingle()
      .then(({ data }) => setEnrolled(!!data));
  }, [user, c?.id]);

  const baseModules = useMemo(() => normalizeModules(c?.modules).map((m, i) => ({
    ...m, body: pack?.bodies[i] ?? m.body, minutes: pack?.minutes[i] ?? m.minutes, slides: pack?.slides?.[i],
  })), [c, pack]);
  const modules = useMemo(() => {
    if (!translation) return baseModules;
    return baseModules.map((m: any, i: number) => {
      const tm = translation.modules?.[i];
      if (!tm) return m;
      return {
        ...m,
        title: tm.title || m.title,
        subject: tm.subject || m.subject,
        learned: tm.learned || m.learned,
        check: m.check ? { ...m.check, q: tm.check?.q || m.check.q, options: (m.check.options ?? []).map((o: string, j: number) => tm.check?.options?.[j] || o) } : m.check,
      };
    });
  }, [baseModules, translation]);

  async function enroll() {
    if (!user) { nav({ to: "/auth" }); return; }
    setEnrolling(true);
    const { error } = await supabase.from("enrollments").insert({ user_id: user.id, certification_id: c.id });
    setEnrolling(false);
    if (error && !/duplicate|unique/i.test(error.message)) { toast.error(error.message); return; }
    setEnrolled(true);
    toast.success("Enrolled — this course is now in your learning portal.");
  }

  const lessonMinutes = baseModules.reduce((n: number, m: any) => n + (Number(m?.minutes) || 0), 0);
  if (!c) return <div className="grid min-h-screen place-items-center"><Loader2 className="animate-spin" /></div>;

  const L = lessonLabels(lang);
  const aside = (
    <div className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-sm lg:mt-0">
      <div className="flex items-baseline justify-between">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">{t("course.price")}</div>
          <div className="mt-1 text-3xl font-black" data-testid="course-price">{info ? money(info.single_cents, info.currency) : formatPrice(c.price_cents)}</div>
        </div>
        <span className="rounded-full bg-emerald-600/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">{L.lessonsFree}</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{L.payOnly}</p>
      <ul className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
        <li className="flex items-center gap-2.5"><BookOpen className="h-4 w-4 text-emerald-700" /> {modules.length} {L.interactiveLessons}</li>
        <li className="flex items-center gap-2.5"><Clock className="h-4 w-4 text-emerald-700" /> {lessonMinutes ? L.aboutMin.replace("{n}", String(Math.round(lessonMinutes / 5) * 5)) : L.selfPaced}</li>
        <li className="flex items-center gap-2.5"><ShieldCheck className="h-4 w-4 text-emerald-700" /> {L.questionExam.replace("{n}", String(c.question_count))} · {c.pass_score}% {t("course.toPass")}</li>
        <li className="flex items-center gap-2.5"><QrCode className="h-4 w-4 text-emerald-700" /> <span className="inline-block first-letter:uppercase">{t("course.verifiable")}</span></li>
      </ul>
      <div className="mt-5 grid gap-2">
        {ready && modules.length > 0 && (
          <Button size="lg" className="w-full bg-emerald-600 text-white hover:bg-emerald-700" onClick={() => nav({ to: "/c/$slug/lesson/$n", params: { slug, n: "1" } })}>
            {L.startLesson1} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
        {hasMission && (
          <Button size="lg" variant="outline" className="w-full border-emerald-600 text-emerald-700" onClick={() => nav({ to: "/c/$slug/mission", params: { slug } })}>
            Play the mission · free <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
        {ready && info?.access.access && (
          <Button size="lg" variant="outline" className="w-full" onClick={() => nav({ to: "/exam/$slug", params: { slug } })}>
            {t("course.startExam")} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
        {enrolled ? (
          <span className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-emerald-600/10 px-4 text-sm font-medium text-emerald-700">
            <Check className="h-4 w-4" /> {t("course.enrolled")}
          </span>
        ) : (
          <Button size="lg" variant="outline" className="w-full" disabled={enrolling} onClick={enroll}>
            {enrolling ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {user ? L.savePortal : t("course.enrollSignIn")}
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <div className="min-w-0">
        <div className="flex items-center justify-between gap-3">
          <Link to="/catalog" className="font-mono text-[10px] uppercase tracking-[0.32em] text-muted-foreground hover:text-foreground">{t("course.back")}</Link>
        </div>
        <Link to="/catalog" search={{ category: c.category }} className="mt-4 inline-block font-mono text-[10px] uppercase tracking-[0.32em] text-emerald-700 hover:underline">◆ {c.category}</Link>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "Course", name: c.title, description: c.summary,
          provider: { "@type": "Organization", name: "CERTIGO" },
          inLanguage: "en", isAccessibleForFree: true,
          educationalCredentialAwarded: "CERTIGO certificate (exam required)",
          offers: info ? { "@type": "Offer", category: "Certificate exam", price: (info.single_cents / 100).toFixed(2), priceCurrency: info.currency } : undefined,
          hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: lessonMinutes ? `PT${lessonMinutes}M` : undefined },
        }) }} />
        <h1 className="mt-2 font-display text-4xl font-black tracking-tighter sm:text-5xl">{translation?.title ?? c.title}</h1>
        <p className="mt-3 text-base text-muted-foreground">{translation?.summary ?? c.summary}</p>
        {lang !== "en" && (
          <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            {translating ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
            {translating ? t("course.translating") : translation ? t("course.translated") : translateError ?? null}
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          {((translation?.skills?.length ? translation.skills : c.skills) ?? []).map((s: string) => (
            <span key={s} className="rounded-full bg-muted px-3 py-1 text-xs">{s}</span>
          ))}
        </div>

        <div className="lg:hidden">{aside}</div>
        {info?.access.access && info.access.via === "pass" && info.access.until && (
          <p className="mt-2 text-xs text-muted-foreground">Your monthly pass is active until {new Date(info.access.until).toLocaleDateString()}.</p>
        )}
        {!ready && (
          <div className="mt-8 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            The lessons for this course are being prepared. The exam and certificate open when they are ready.
          </div>
        )}
        {ready && info && !info.access.access && (
          <div className="mt-8">
            <h2 className="font-display text-xl font-extrabold tracking-tight">Get certified</h2>
            <p className="mt-1 text-sm text-muted-foreground">Read the lessons for free. When you're ready, unlock the exam: pass it and your verified certificate is issued instantly.</p>
            <div className="mt-4"><CheckoutPanel certificationId={c.id} info={info} onPaid={() => void reloadAccess()} /></div>
          </div>
        )}

        {ready && <LessonList slug={slug} certificationId={c.id} modules={modules} />}
        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-xl font-extrabold tracking-tight">More in {c.category}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {related.map((r) => (
                <Link key={r.slug} to="/c/$slug" params={{ slug: r.slug }} className="rounded-xl border border-border bg-card p-4 transition hover:border-emerald-600/40">
                  <div className="font-semibold leading-snug">{r.title}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{r.summary}</p>
                </Link>
              ))}
            </div>
            <Link to="/catalog" search={{ category: c.category }} className="mt-3 inline-block text-sm text-emerald-700 hover:underline">See all {c.category} courses →</Link>
          </section>
        )}
        </div>
        <aside className="hidden lg:block"><div className="sticky top-24">{aside}</div></aside>
      </div>
      <Footer />
    </div>
  );
}
