import type { JobListFilters } from "@/lib/api/types";
import type { JobDetailVm } from "@/lib/mappers/map-job-detail";
import type { JobListItemVm } from "@/lib/mappers/map-job-list";

export const jobListItemFixture: JobListItemVm = {
  id: "abc",
  title: "Développeur",
  company: "Acme",
  location: "Paris",
  publishAt: "2026-01-01",
  addedAt: "2026-11-10T12:00:00Z",
  href: "/jobs/abc",
};

export const jobListFiltersFixture: JobListFilters = {
  q: "",
  company: "",
  location: "",
  publishAfter: "",
  sort: "added_at",
  limit: 20,
  offset: 0,
};

export const jobDetailFixture: JobDetailVm = {
  id: "abc",
  title: "Développeur",
  company: "Acme",
  location: "Paris",
  publishAt: "2026-01-01",
  addedAt: "2026-11-10T12:00:00Z",
  sourceUrl: "https://ex.com/1",
  descriptionMd: "## Mission\n\nBuild things.\n\n<script>alert(1)</script>",
  classification: {
    sectors: [{ id: "informatique", label: "Informatique" }],
    subsectors: [{ id: "it_dev_logiciel", label: "Développement logiciel" }],
    skills: ["TypeScript", "React"],
    experienceMin: 2,
    experienceMax: 5,
    educationLevel: "bac+3",
  },
};
