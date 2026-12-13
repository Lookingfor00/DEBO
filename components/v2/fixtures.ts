import type { JobDetailVm } from "@/lib/mappers/map-job-detail";
import type { JobListItemVm } from "@/lib/mappers/map-job-list";
import type { PayPlanVm } from "@/lib/mappers/map-pay-page";

export const v2JobCardFixture: JobListItemVm = {
  id: "abc",
  title: "Développeur",
  company: "Acme",
  location: "Bamako",
  publishAt: "2026-01-01",
  addedAt: "2026-11-10T12:00:00Z",
  href: "/jobs/abc",
};

export const v2PlansFixture: PayPlanVm[] = [
  {
    id: "p1",
    slug: "test",
    displayName: "Premium · Plan de test",
    priceXof: 1000,
    durationDays: 30,
  },
];

export const v2JobDetailFixture: JobDetailVm = {
  id: "abc",
  title: "Développeur",
  company: "Acme",
  location: "Bamako",
  publishAt: "2026-01-01",
  addedAt: "2026-11-10T12:00:00Z",
  sourceUrl: "https://ex.com/1",
  descriptionMd: "## Mission\n\nBuild things.",
  classification: {
    sectors: [{ id: "informatique", label: "Informatique" }],
    subsectors: [{ id: "it_dev_logiciel", label: "Développement logiciel" }],
    skills: ["TypeScript"],
    experienceMin: 2,
    experienceMax: 5,
    educationLevel: "bac+3",
  },
};
