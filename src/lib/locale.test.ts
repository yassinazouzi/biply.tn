import { describe, expect, it } from "vitest";
import { chooseLocale, formatServiceTime, localeDirection } from "@/lib/locale";

describe("Biply language preference", () => {
  it("honors the selected language over the browser language", () => {
    expect(chooseLocale("ar", "en-US,en;q=0.9")).toBe("ar");
    expect(localeDirection("ar")).toBe("rtl");
  });

  it("negotiates regional variants by preference and defaults to French", () => {
    expect(chooseLocale(undefined, "de-DE,fr-CA;q=0.5,en-GB;q=0.8")).toBe("en");
    expect(chooseLocale(undefined, "ar-TN;q=0,ja")).toBe("fr");
    expect(chooseLocale("unknown", "ar-TN,en;q=0.8")).toBe("ar");
  });

  it("keeps Tunisian Arabic distinct from standard Arabic", () => {
    expect(chooseLocale(undefined, "aeb-TN,ar;q=0.9")).toBe("aeb");
    expect(chooseLocale("aeb", "fr-TN")).toBe("aeb");
    expect(chooseLocale(undefined, "ar-TN")).toBe("ar");
    expect(localeDirection("aeb")).toBe("rtl");
  });

  it("formats service time in the venue timezone", () => {
    expect(formatServiceTime("2026-11-27T12:30:00Z", "en")).toBe("13:30");
  });
});
