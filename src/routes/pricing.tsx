import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/kredo/Header";
import { Footer } from "@/components/saas/Footer";
import { lookup, useI18n } from "@/lib/i18n";
import { jsonLd } from "@/lib/json-ld";
import { CheckoutPanel, money, useCheckoutInfo } from "@/components/checkout/Checkout";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — CERTIGO." },
      { name: "description", content: "Lessons are free. Pay only to take a certificate exam: one certificate, or a monthly pass for every exam." },
    ],
  }),
  component: PricingPage,
});

const FAQ = ["pr.f1", "pr.f2", "pr.f3", "pr.f4"];

function PricingPage() {
  const { t } = useI18n();
  const { info, reload } = useCheckoutInfo(null);
  const single = info ? money(info.single_cents, info.currency) : "";
  const pass = info ? money(info.pass_cents, info.currency) : "";
  const days = info?.pass_days ?? 30;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <section className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
        <div className="font-mono text-[10px] uppercase tracking-[0.32em] text-emerald-700">◆ {t("nav.pricing")}</div>
        <h1 className="mt-3 font-display text-4xl font-black tracking-tighter sm:text-5xl">{t("pr.title")}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          {t("pr.sub")}
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border p-6">
            <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">{t("pr.one")}</div>
            <div className="mt-2 text-4xl font-black">{single}</div>
            <p className="mt-2 text-sm text-muted-foreground">{t("pr.oneText")}</p>
            <Link to="/catalog" className="mt-5 inline-flex h-10 items-center rounded-md border border-border px-4 text-sm font-medium hover:bg-muted">{t("pr.choose")}</Link>
          </div>
          <div className="rounded-2xl border-2 border-emerald-600/50 p-6">
            <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-700">{t("co.pass")}</div>
            <div className="mt-2 text-4xl font-black">{pass}<span className="text-base font-medium text-muted-foreground"> / {days} {t("co.days")}</span></div>
            <p className="mt-2 text-sm text-muted-foreground">{t("pr.passText").replace("{n}", String(days))}</p>
          </div>
        </div>

        {info && (
          <div className="mt-8">
            <h2 className="font-display text-xl font-extrabold tracking-tight">{t("co.buyPass")}</h2>
            {info.access.access && info.access.via === "pass" && info.access.until ? (
              <p className="mt-2 text-sm text-emerald-700">{t("pr.active").replace("{d}", new Date(info.access.until).toLocaleDateString()).replace("{n}", String(days))}</p>
            ) : null}
            <div className="mt-3"><CheckoutPanel info={info} showSingle={false} onPaid={() => void reload()} /></div>
          </div>
        )}

        <div className="mt-14 grid gap-8 sm:grid-cols-2">
          {FAQ.map((k) => (
            <div key={k}>
              <h3 className="font-semibold">{t(`${k}q`)}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t(`${k}a`)}</p>
            </div>
          ))}
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({
          "@context": "https://schema.org", "@type": "FAQPage",
          mainEntity: FAQ.map((k) => ({ "@type": "Question", name: lookup("en", `${k}q`), acceptedAnswer: { "@type": "Answer", text: lookup("en", `${k}a`) } })),
        }) }} />
        <div className="mt-14 rounded-2xl border border-border bg-muted/30 p-6">
          <h2 className="font-semibold">{t("pr.teams")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("pr.teamsText")} <Link to="/contact" className="underline underline-offset-4">{t("pr.contact")}</Link></p>
        </div>
      </section>
      <Footer />
    </div>
  );
}
