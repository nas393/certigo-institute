import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

type Slide = { title: string; points: string[]; takeaway: string };
type Pack = { slug: string; minutes: number[]; bodies: string[]; slides: Slide[][] };

const dir = join(__dirname);
const read = (p: string): Pack => JSON.parse(readFileSync(join(dir, p), "utf8"));
const ptFiles = readdirSync(join(dir, "pt")).filter((f) => f.endsWith(".json"));

describe("Portuguese lesson packs", () => {
  it("exist for the launch courses", () => {
    expect(ptFiles.length).toBeGreaterThanOrEqual(11);
  });
  for (const file of ptFiles) {
    it(`${file} matches the English structure`, () => {
      const en = read(file);
      const pt = read(join("pt", file));
      expect(pt.slug).toBe(en.slug);
      expect(pt.minutes).toEqual(en.minutes);
      expect(pt.bodies.length).toBe(en.bodies.length);
      pt.bodies.forEach((b, i) => {
        expect(b.split("\n").length).toBe(en.bodies[i].split("\n").length);
        expect(b.trim().length).toBeGreaterThan(0);
      });
      expect(pt.slides.length).toBe(en.slides.length);
      pt.slides.forEach((lesson, i) => {
        expect(lesson.length).toBe(en.slides[i].length);
        lesson.forEach((s, j) => {
          expect(s.points.length).toBe(en.slides[i][j].points.length);
          expect(s.title && s.takeaway).toBeTruthy();
        });
      });
    });
  }
});
