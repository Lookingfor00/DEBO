import { describe, expect, it } from "vitest";

import { mapJobDetail } from "@/lib/mappers/map-job-detail";

describe("mapJobDetail", () => {
  it("maps dto fields to the detail view-model", () => {
    const vm = mapJobDetail({
      id: "abc",
      source_url: "https://ex.com/1",
      title: "Développeur",
      company: "Acme",
      location: "Paris",
      publish_at: "2026-01-01",
      description_md: "## Mission\nBuild",
      external_id: "ext-1",
      deadline: null,
    });
    expect(vm).toEqual({
      id: "abc",
      title: "Développeur",
      company: "Acme",
      location: "Paris",
      publishAt: "2026-01-01",
      addedAt: null,
      sourceUrl: "https://ex.com/1",
      descriptionMd: "## Mission\nBuild",
      classification: null,
    });
  });

  it("maps classified tags to French labels", () => {
    const vm = mapJobDetail({
      id: "abc",
      source_url: null,
      title: "Dev",
      company: null,
      location: null,
      publish_at: null,
      description_md: null,
      external_id: null,
      deadline: null,
      classification: {
        sector_ids: ["informatique"],
        subsector_ids: ["it_dev_logiciel"],
        skills: ["TypeScript", "React"],
        experience_min: 2,
        experience_max: 5,
        education_level: "bac+3",
      },
    });
    expect(vm.classification).toEqual({
      sectors: [{ id: "informatique", label: expect.any(String) }],
      subsectors: [{ id: "it_dev_logiciel", label: expect.any(String) }],
      skills: ["TypeScript", "React"],
      experienceMin: 2,
      experienceMax: 5,
      educationLevel: "bac+3",
    });
    expect(vm.classification?.sectors[0]?.label).not.toBe("informatique");
    expect(vm.classification?.subsectors[0]?.label).not.toBe("it_dev_logiciel");
  });
});
