import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/kredo/Header";
import { Footer } from "@/components/saas/Footer";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "How we assess — CERTIGO." },
      { name: "description", content: "How CERTIGO courses are written, how exams work, how certificates are verified, and what a CERTIGO certificate is and is not." },
    ],
  }),
  component: AboutPage,
});

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl font-extrabold tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function AboutPage() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <div className="font-mono text-[10px] uppercase tracking-[0.32em] text-emerald-700">◆ {t("ab.kicker")}</div>
        <h1 className="mt-3 font-display text-4xl font-black tracking-tighter sm:text-5xl">{t("ab.h1")}</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {t("ab.lead")}
        </p>

        <Block title={`1. ${t("ab.t1")}`}>
          <p>{t("ab.p1a")}</p>
          <p>{t("ab.p1b")}</p>
          <p>{t("ab.p1c")}</p>
        </Block>

        <Block title={`2. ${t("ab.t2")}`}>
          <ul className="list-disc space-y-1.5 ps-5">
            <li>{t("ab.e1")}</li>
            <li>{t("ab.e2")}</li>
            <li>{t("ab.e3")}</li>
            <li>{t("ab.e4")}</li>
          </ul>
        </Block>

        <Block title={`3. ${t("ab.t3")}`}>
          <p>{t("ab.v1")} <Link to="/" className="underline underline-offset-4">{t("ab.v2")}</Link>{t("ab.v3")}</p>
          <p>{t("ab.v4")}</p>
        </Block>

        <Block title={`4. ${t("ab.t4")}`}>
          <p>{t("ab.w1")}</p>
          <p>{t("ab.w2")}</p>
        </Block>

        <Block title={`5. ${t("ab.t5")}`}>
          <p>{t("ab.q1")} <Link to="/contact" className="underline underline-offset-4">{t("ab.q2")}</Link>. {t("ab.q3")}</p>
        </Block>
      </article>
      <Footer />
    </div>
  );
}
