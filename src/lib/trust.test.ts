import { describe, expect, it } from "vitest";
import { computeTrust, type VerificationRecord } from "./trust";
import { UI } from "./ui-strings";

const rec: VerificationRecord = {
  found: true, serial: "X", recipient_name: "A", recipient_id: "u", issued_at: "2026-12-01",
  revoked: false, score: 85, cert_title: "T", issuer_name: "CERTIGO", category: "c", summary: "",
  competencies: ["a"], modules: [1], question_count: 15, pass_score: 70, hours: 6,
  attempt_count: 1, issuer_credentials_issued: 3,
};

describe("computeTrust", () => {
  it("scores 100 for a complete active record and reads in English by default", () => {
    const t = computeTrust(rec);
    expect(t.score).toBe(100);
    expect(t.factors[0].label).toBe("Verified issuer");
    expect(t.factors[2].detail).toContain("85%");
  });
  it("uses the translator it is given", () => {
    const pt = (k: string, v?: Record<string, string | number>) =>
      Object.entries(v ?? {}).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, String(b)), UI[k].pt);
    const t = computeTrust(rec, pt);
    expect(t.factors[0].label).toBe("Emissor verificado");
    expect(t.factors[5].detail).toBe("3 credenciais emitidas neste curso");
  });
});
