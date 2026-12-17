import { useEffect, useMemo, useState } from "react";
import { translateTexts } from "@/lib/translate.functions";
import { useI18n } from "@/lib/i18n";

const memory = new Map<string, string>();

/**
 * Shows short database texts (such as a mission step) in the selected language.
 * Returns the source texts until the translation arrives, and for English.
 */
export function useTranslatedTexts(input: string[]): string[] {
  const texts = input.map((t) => (typeof t === "string" ? t : ""));
  const { lang } = useI18n();
  const key = useMemo(() => JSON.stringify(texts), [texts]);
  const [, force] = useState(0);

  useEffect(() => {
    if (lang === "en" || texts.length === 0) return;
    const missing = texts.filter((t) => t.trim() && !memory.has(`${lang}:${t}`));
    if (missing.length === 0) return;
    let alive = true;
    translateTexts({ data: { lang: lang as "fr" | "es" | "pt" | "ar", texts: missing.slice(0, 40) } })
      .then((out) => {
        out.forEach((v, i) => memory.set(`${lang}:${missing[i]}`, v));
        if (alive) force((n) => n + 1);
      })
      .catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, lang]);

  if (lang === "en") return texts;
  return texts.map((t) => memory.get(`${lang}:${t}`) ?? t);
}
