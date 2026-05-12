import {
  SUPPORTED_LOCALES,
  DEFAULT_LOCALE,
  dictionaries,
  isLocale,
  type Dictionary,
} from "./dictionaries";

function collectKeys(obj: any, prefix = ""): string[] {
  if (typeof obj !== "object" || obj === null) return [prefix];
  return Object.entries(obj).flatMap(([k, v]) =>
    collectKeys(v, prefix ? `${prefix}.${k}` : k),
  );
}

describe("i18n dictionaries", () => {
  it("supports exactly en, es, pt, fr, de", () => {
    expect([...SUPPORTED_LOCALES].sort()).toEqual(["de", "en", "es", "fr", "pt"]);
  });

  it("default locale is en", () => {
    expect(DEFAULT_LOCALE).toBe("en");
  });

  it("has Chinese removed from supported locales (regression)", () => {
    expect(SUPPORTED_LOCALES).not.toContain("zh");
    expect(dictionaries as Record<string, unknown>).not.toHaveProperty("zh");
  });

  it("isLocale guard works", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("es")).toBe(true);
    expect(isLocale("zh")).toBe(false);
    expect(isLocale("")).toBe(false);
    expect(isLocale(null)).toBe(false);
    expect(isLocale(undefined)).toBe(false);
    expect(isLocale(123)).toBe(false);
  });

  it("every supported locale has a dictionary", () => {
    for (const code of SUPPORTED_LOCALES) {
      expect(dictionaries[code]).toBeDefined();
      expect(typeof dictionaries[code]).toBe("object");
    }
  });

  it("every locale has the same key set as en (no drift)", () => {
    const enKeys = collectKeys(dictionaries.en).sort();
    for (const code of SUPPORTED_LOCALES) {
      const localeKeys = collectKeys(dictionaries[code]).sort();
      expect(localeKeys).toEqual(enKeys);
    }
  });

  it("nav labels exist for every locale", () => {
    for (const code of SUPPORTED_LOCALES) {
      const d = dictionaries[code] as Dictionary;
      expect(d.nav.dashboard).toBeTruthy();
      expect(d.nav.aiChat).toBeTruthy();
      expect(d.nav.projects).toBeTruthy();
      expect(d.nav.todo).toBeTruthy();
      expect(d.nav.activity).toBeTruthy();
      expect(d.nav.users).toBeTruthy();
      expect(d.nav.settings).toBeTruthy();
      expect(d.nav.help).toBeTruthy();
    }
  });

  it("todo statuses exist for every locale", () => {
    for (const code of SUPPORTED_LOCALES) {
      const d = dictionaries[code] as Dictionary;
      expect(d.todo.statuses.in_progress).toBeTruthy();
      expect(d.todo.statuses.scheduled).toBeTruthy();
      expect(d.todo.statuses.completed).toBeTruthy();
    }
  });
});
