import { describe, expect, it } from "vitest";
import { hasEnglishPack } from "./index";

describe("hasEnglishPack", () => {
  it("is true for a course with an English lesson pack", () => {
    expect(hasEnglishPack("people-management-fundamentals")).toBe(true);
  });
  it("is false for a course without lesson text", () => {
    expect(hasEnglishPack("markets-and-orders-basics")).toBe(false);
    expect(hasEnglishPack("no-such-course")).toBe(false);
  });
});
