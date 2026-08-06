import en from "../i18n/en.json" with { type: "json" };
import de from "../i18n/de.json" with { type: "json" };

const dictionaries: Record<string, any> = { en, de };

export type Translator = (
  key: string,
  params?: Record<string, string | number>,
) => string;

export function getTranslator(lang: string): Translator {
  const dict = dictionaries[lang] || dictionaries["en"];
  return function t(key: string, params?: Record<string, string | number>) {
    const keys = key.split(".");
    let val = dict;
    for (const k of keys) {
      if (val[k] === undefined) return key;
      val = val[k];
    }
    if (typeof val !== "string") return key;
    if (params) {
      return Object.entries(params).reduce(
        (acc, [k, v]) => acc.replace(new RegExp(`{{${k}}}`, "g"), String(v)),
        val,
      );
    }
    return val;
  };
}
