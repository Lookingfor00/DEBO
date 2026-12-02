import { describe, expect, it } from "vitest";

import { addTag, removeTag } from "@/lib/alerts/alert-tags";
import {
  formatExperienceYears,
  isExperienceRangeValid,
} from "@/lib/alerts/experience-options";

describe("addTag", () => {
  it("appends a new tag below the previous ones", () => {
    expect(addTag(["dev"], "react")).toEqual(["dev", "react"]);
    expect(addTag(addTag([], "a"), "b")).toEqual(["a", "b"]);
  });

  it("ignores blanks and case-insensitive duplicates", () => {
    expect(addTag(["dev"], "  ")).toEqual(["dev"]);
    expect(addTag(["dev"], "DEV")).toEqual(["dev"]);
  });
});

describe("removeTag", () => {
  it("removes only the given tag", () => {
    expect(removeTag(["a", "b", "c"], "b")).toEqual(["a", "c"]);
  });
});

describe("experience helpers", () => {
  it("accepts missing bounds and max >= min", () => {
    expect(isExperienceRangeValid(null, null)).toBe(true);
    expect(isExperienceRangeValid(2, null)).toBe(true);
    expect(isExperienceRangeValid(null, 5)).toBe(true);
    expect(isExperienceRangeValid(2, 2)).toBe(true);
    expect(isExperienceRangeValid(5, 2)).toBe(false);
  });

  it("formats years in French", () => {
    expect(formatExperienceYears(0)).toBe("Débutant (0 an)");
    expect(formatExperienceYears(1)).toBe("1 an");
    expect(formatExperienceYears(3)).toBe("3 ans");
    expect(formatExperienceYears(15)).toBe("15 ans et plus");
  });
});
