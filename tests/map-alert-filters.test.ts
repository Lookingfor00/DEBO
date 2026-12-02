import { describe, expect, it } from "vitest";

import {
  mapAlertFiltersRow,
  normalizeAlertFiltersInput,
  normalizeKeywords,
  splitLegacyKeywords,
} from "@/lib/mappers/map-alert-filters";

describe("normalizeKeywords", () => {
  it("trims, drops blanks, and dedupes case-insensitively keeping order", () => {
    expect(
      normalizeKeywords([" Dev ", "", "dev", "Bamako", "BAMAKO", "java"]),
    ).toEqual(["Dev", "Bamako", "java"]);
  });

  it("returns an empty list for non-arrays", () => {
    expect(normalizeKeywords(undefined)).toEqual([]);
    expect(normalizeKeywords(42)).toEqual([]);
  });

  it("caps tag length and tag count", () => {
    const long = "x".repeat(200);
    expect(normalizeKeywords([long])[0]).toHaveLength(60);
    const many = Array.from({ length: 40 }, (_, i) => `tag${i}`);
    expect(normalizeKeywords(many)).toHaveLength(20);
  });
});

describe("splitLegacyKeywords", () => {
  it("splits on commas and whitespace", () => {
    expect(splitLegacyKeywords("développeur bamako, react")).toEqual([
      "développeur",
      "bamako",
      "react",
    ]);
    expect(splitLegacyKeywords("   ")).toEqual([]);
  });
});

describe("normalizeAlertFiltersInput", () => {
  it("accepts an empty filter (tags optional)", () => {
    expect(normalizeAlertFiltersInput({})).toEqual({
      ok: true,
      value: {
        keywords: [],
        experience_min: null,
        experience_max: null,
        sector_ids: [],
        subsector_ids: [],
      },
    });
  });

  it("accepts experience from numbers and numeric strings, blank = no limit", () => {
    const result = normalizeAlertFiltersInput({
      keywords: ["dev"],
      experience_min: "2",
      experience_max: "",
    });
    expect(result).toMatchObject({
      ok: true,
      value: { keywords: ["dev"], experience_min: 2, experience_max: null },
    });
  });

  it("rejects experience max below min", () => {
    expect(
      normalizeAlertFiltersInput({ experience_min: 5, experience_max: 2 }),
    ).toEqual({ ok: false, error: "experience_range_invalid" });
  });

  it("rejects values outside the allowed options", () => {
    expect(normalizeAlertFiltersInput({ experience_min: 4 })).toEqual({
      ok: false,
      error: "experience_invalid",
    });
    expect(normalizeAlertFiltersInput({ experience_max: "abc" })).toEqual({
      ok: false,
      error: "experience_invalid",
    });
  });

  it("treats a legacy string keywords value as a tag list", () => {
    expect(normalizeAlertFiltersInput({ keywords: "dev react" })).toMatchObject(
      { ok: true, value: { keywords: ["dev", "react"] } },
    );
  });

  it("dedupes sector and sub-sector ids and drops blanks", () => {
    expect(
      normalizeAlertFiltersInput({
        sector_ids: ["sante", "sante", " "],
        subsector_ids: ["a", "a"],
      }),
    ).toMatchObject({
      ok: true,
      value: { sector_ids: ["sante"], subsector_ids: ["a"] },
    });
  });
});

describe("mapAlertFiltersRow", () => {
  it("maps a v2 row", () => {
    expect(
      mapAlertFiltersRow({
        keywords_list: ["dev"],
        keywords: "",
        experience_min: 1,
        experience_max: 3,
        sector_ids: ["sante"],
        subsector_ids: [],
      }),
    ).toEqual({
      keywords: ["dev"],
      experience_min: 1,
      experience_max: 3,
      sector_ids: ["sante"],
      subsector_ids: [],
    });
  });

  it("falls back to the legacy text column when the list is empty", () => {
    expect(
      mapAlertFiltersRow({
        keywords_list: [],
        keywords: "dev bamako",
        experience_min: null,
        experience_max: null,
        sector_ids: null,
        subsector_ids: null,
      }),
    ).toMatchObject({ keywords: ["dev", "bamako"], sector_ids: [] });
  });

  it("returns an empty filter for a missing row", () => {
    expect(mapAlertFiltersRow(null)).toEqual({
      keywords: [],
      experience_min: null,
      experience_max: null,
      sector_ids: [],
      subsector_ids: [],
    });
  });
});
