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
