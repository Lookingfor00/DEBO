import { describe, expect, it } from "vitest";

import {
  addSector,
  removeSector,
  toggleSubsector,
} from "@/lib/alerts/sector-selection";

const empty = { sectorIds: [] as string[], subsectorIds: [] as string[] };

describe("sector selection", () => {
  it("adds a sector once, in order", () => {
    const one = addSector(empty, "sante");
    const two = addSector(one, "finance");
    expect(two.sectorIds).toEqual(["sante", "finance"]);
    expect(addSector(two, "sante").sectorIds).toEqual(["sante", "finance"]);
  });

  it("ignores blank ids", () => {
    expect(addSector(empty, "  ")).toEqual(empty);
  });

  it("stops adding sectors at the cap", () => {
    let selection = empty;
    for (let i = 0; i < 15; i += 1) {
      selection = addSector(selection, `s${i}`);
    }
    expect(selection.sectorIds).toHaveLength(10);
  });

  it("removing a sector drops its sub-sectors only", () => {
    const selection = {
      sectorIds: ["sante", "finance"],
      subsectorIds: ["sante_a", "finance_b"],
    };
    expect(removeSector(selection, "sante", ["sante_a", "sante_c"])).toEqual({
      sectorIds: ["finance"],
      subsectorIds: ["finance_b"],
    });
  });

  it("toggles a sub-sector on and off", () => {
    const on = toggleSubsector(empty, "sante_a");
    expect(on.subsectorIds).toEqual(["sante_a"]);
    expect(toggleSubsector(on, "sante_a").subsectorIds).toEqual([]);
  });
});
