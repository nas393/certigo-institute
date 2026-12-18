import { UI } from "@/lib/ui-strings";

/**
 * CERTIGO. Trust Status — a transparent authenticity score for one credential.
 * Every factor is derived from the verification record itself; nothing is invented.
 */

export interface VerificationRecord {
  found: boolean;
  serial: string;
  recipient_name: string;
  recipient_id: string;
  issued_at: string;
  revoked: boolean;
  score: number;
  cert_title: string;
  issuer_name: string;
  category: string;
  summary: string;
  competencies: string[];
  modules: any[];
  question_count: number;
  pass_score: number;
  hours: number;
  attempt_count: number;
  issuer_credentials_issued: number;
  scan_count?: number;
}

export interface TrustFactor {
  label: string;
  detail: string;
  points: number;
  max: number;
  ok: boolean;
}

export interface TrustStatus {
  score: number;
  factors: TrustFactor[];
  band: "high" | "medium" | "low";
}

type Translate = (key: string, vars?: Record<string, string | number>) => string;

const english: Translate = (key, vars) => {
  const raw = UI[key]?.en ?? key;
  return vars ? Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), raw) : raw;
};

export function computeTrust(r: VerificationRecord, t: Translate = english): TrustStatus {
  const factors: TrustFactor[] = [];

  const issuerOk = !!r.issuer_name?.trim();
  factors.push({
    label: t("trust.issuer"),
    detail: issuerOk ? t("trust.issuerYes", { name: r.issuer_name }) : t("trust.issuerNo"),
    points: issuerOk ? 20 : 0,
    max: 20,
    ok: issuerOk,
  });

  const identityOk = !!r.recipient_id && !!r.recipient_name?.trim();
  factors.push({
    label: t("trust.identity"),
    detail: identityOk ? t("trust.identityYes") : t("trust.identityNo"),
    points: identityOk ? 20 : 0,
    max: 20,
    ok: identityOk,
  });

  const assessed = r.attempt_count > 0 && r.score >= (r.pass_score ?? 70);
  factors.push({
    label: t("trust.assessed"),
    detail: assessed
      ? t("trust.assessedYes", { score: r.score, pass: r.pass_score, n: r.question_count })
      : t("trust.assessedNo"),
    points: assessed ? 20 : 0,
    max: 20,
    ok: assessed,
  });

  const evidence = (r.modules?.length ?? 0) > 0 || (r.competencies?.length ?? 0) > 0;
  factors.push({
    label: t("trust.evidence"),
    detail: evidence
      ? t("trust.evidenceYes", { m: r.modules?.length ?? 0, c: r.competencies?.length ?? 0 })
      : t("trust.evidenceNo"),
    points: evidence ? 15 : 0,
    max: 15,
    ok: evidence,
  });

  factors.push({
    label: t("trust.active"),
    detail: r.revoked ? t("trust.revoked") : t("trust.activeYes"),
    points: r.revoked ? 0 : 15,
    max: 15,
    ok: !r.revoked,
  });

  const history = r.issuer_credentials_issued > 0;
  factors.push({
    label: t("trust.history"),
    detail: history
      ? t(r.issuer_credentials_issued === 1 ? "trust.historyOne" : "trust.historyMany", { n: r.issuer_credentials_issued })
      : t("trust.historyFirst"),
    points: history ? 10 : 5,
    max: 10,
    ok: history,
  });

  const score = factors.reduce((s, f) => s + f.points, 0);
  return {
    score,
    factors,
    band: score >= 90 ? "high" : score >= 70 ? "medium" : "low",
  };
}

/** Human date used across verification surfaces: "12 September 2026". */
export function formatLongDate(iso: string, locale = "en-GB"): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
}
