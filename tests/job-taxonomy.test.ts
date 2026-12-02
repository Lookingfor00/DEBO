import { describe, expect, it } from "vitest";

import {
  isValidSector,
  isValidSubsector,
  listSectorOptions,
  listSectors,
  listSubsectors,
  validateSectorSelection,
} from "@/lib/alerts/job-taxonomy";

describe("job taxonomy", () => {
  it("lists the 28 sectors with id and label only", () => {
    const sectors = listSectors();
    expect(sectors).toHaveLength(28);
    expect(sectors[0]).toEqual({ id: "sante", label: expect.any(String) });
    expect(Object.keys(sectors[0] ?? {}).sort()).toEqual(["id", "label"]);
    expect(sectors.map((s) => s.id)).toContain("informatique");
    expect(sectors.map((s) => s.id)).toContain(
      "genie_civil_hydraulique_topographie",
    );
  });

  it("lists sub-sectors of a sector and none for unknown sectors", () => {
    const subs = listSubsectors("sante");
    expect(subs.length).toBeGreaterThan(3);
    expect(subs.map((s) => s.id)).toContain("sante_medecine_generale");
    expect(listSubsectors("nope")).toEqual([]);
  });

  it("validates ids", () => {
    expect(isValidSector("sante")).toBe(true);
    expect(isValidSector("sante_medecine_generale")).toBe(false);
    expect(isValidSubsector("sante_medecine_generale")).toBe(true);
    expect(isValidSubsector("sante")).toBe(false);
  });

  it("builds nested options for the selector", () => {
    const options = listSectorOptions();
    expect(options).toHaveLength(28);
    const sante = options.find((o) => o.id === "sante");
    expect(sante?.subsectors.map((s) => s.id)).toContain(
      "sante_medecine_generale",
    );
  });
});

describe("validateSectorSelection", () => {
  it("accepts an empty selection", () => {
    expect(validateSectorSelection([], [])).toEqual({ ok: true });
  });

  it("accepts sub-sectors under a selected sector", () => {
    expect(
      validateSectorSelection(["sante"], ["sante_medecine_generale"]),
    ).toEqual({ ok: true });
  });

  it("rejects unknown ids", () => {
    expect(validateSectorSelection(["nope"], [])).toEqual({
      ok: false,
      error: "sector_invalid",
    });
    expect(validateSectorSelection(["sante"], ["nope"])).toEqual({
      ok: false,
      error: "subsector_invalid",
    });
  });

  it("rejects a sub-sector whose sector is not selected", () => {
    expect(
      validateSectorSelection(["informatique"], ["sante_medecine_generale"]),
    ).toEqual({ ok: false, error: "subsector_sector_mismatch" });
  });

  it("caps the selection size", () => {
    const sectors = listSectors()
      .slice(0, 11)
      .map((s) => s.id);
    expect(validateSectorSelection(sectors, [])).toEqual({
      ok: false,
      error: "too_many_selected",
    });
  });
});
