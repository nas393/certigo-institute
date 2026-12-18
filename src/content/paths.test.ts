import { describe, expect, it } from "vitest";
import { PATHS } from "./paths";
import { hasEnglishPack } from "./lessons";

describe("learning paths", () => {
  it("has the 8 launch paths with unique slugs", () => {
    expect(PATHS).toHaveLength(8);
    expect(new Set(PATHS.map((p) => p.slug)).size).toBe(8);
  });
  it("only uses courses that have lesson text, with no repeats inside a path", () => {
    for (const p of PATHS) {
      expect(new Set(p.courses).size).toBe(p.courses.length);
      for (const s of p.courses) expect(hasEnglishPack(s), `${p.slug}: ${s}`).toBe(true);
    }
  });
});

import { pathText } from "./paths-i18n";

describe("path translations", () => {
  it("cover every path in Portuguese and Arabic with the same number of competencies", () => {
    for (const p of PATHS) {
      for (const lang of ["pt", "ar"] as const) {
        const tx = pathText(p.slug, p.level, lang);
        expect(tx, `${p.slug} ${lang}`).not.toBeNull();
        expect(tx!.competencies.length).toBe(p.competencies.length);
        expect(tx!.level).not.toMatch(/Foundation|Intermediate|Advanced/);
      }
    }
  });
});
