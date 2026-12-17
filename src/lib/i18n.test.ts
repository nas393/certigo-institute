import { describe, expect, it } from "vitest";
import { detectLang, lookup } from "./i18n";
import { UI } from "./ui-strings";

describe("detectLang", () => {
  it("picks Portuguese in Angola whatever the browser says", () => {
    expect(detectLang("Africa/Luanda", ["en-US"])).toBe("pt");
  });
  it("follows a supported browser language elsewhere", () => {
    expect(detectLang("Asia/Beirut", ["ar-LB", "en"])).toBe("ar");
    expect(detectLang("Europe/London", ["en-GB"])).toBe("en");
  });
  it("falls back to Portuguese", () => {
    expect(detectLang("Asia/Tokyo", ["ja-JP"])).toBe("pt");
  });
});

describe("page strings", () => {
  it("every entry has English, Portuguese and Arabic text", () => {
    for (const [k, v] of Object.entries(UI)) {
      expect(v.en, k).toBeTruthy();
      expect(v.pt, k).toBeTruthy();
      expect(v.ar, k).toBeTruthy();
    }
  });
  it("falls back to English for French until translated", () => {
    const key = Object.keys(UI)[0];
    if (key) expect(lookup("fr", key)).toBe(UI[key].en);
  });
});
