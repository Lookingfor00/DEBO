import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  v2JobCardFixture,
  v2JobDetailFixture,
  v2PlansFixture,
} from "@/components/v2/fixtures";
import { V2HeaderView } from "@/components/v2/v2-header-view";
import { V2JobDetailView } from "@/components/v2/v2-job-detail-view";
import { V2JobListView } from "@/components/v2/v2-job-list-view";
import { V2LandingView } from "@/components/v2/v2-landing-view";
import { jobListFiltersFixture } from "@/components/jobs/fixtures";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("V2HeaderView", () => {
  it("links to the caramel site and subscribe", () => {
    const html = renderToStaticMarkup(
      createElement(V2HeaderView, {
        isAuthenticated: false,
        displayName: null,
      }),
    );
    expect(html).toContain("Ancienne version");
    expect(html).toContain('href="/v1"');
    expect(html).toContain("S’abonner");
    expect(html).toContain('href="/pay"');
    expect(html).toContain("/auth/login");
  });
});

describe("V2LandingView", () => {
  it("renders the Mali hero, latest jobs, and CTAs", () => {
    const html = renderToStaticMarkup(
      createElement(V2LandingView, {
        latestJobs: [v2JobCardFixture],
        plans: v2PlansFixture,
        formspreeUrl: "https://formspree.io/f/test",
      }),
    );
    expect(html).toContain("Votre prochain emploi");
    expect(html).toContain("au Mali");
    expect(html).toContain("Développeur");
    expect(html).toContain('href="/jobs"');
    expect(html).toContain('href="/alerts"');
    expect(html).toContain("Contactez-nous");
  });
});

describe("V2JobListView", () => {
  it("renders Date d’ajout on cards", () => {
    const html = renderToStaticMarkup(
      createElement(V2JobListView, {
        items: [v2JobCardFixture],
        total: 1,
        filters: jobListFiltersFixture,
        isError: false,
        error: null,
      }),
    );
    expect(html).toContain("Ajoutée le");
    expect(html).toContain("/jobs/abc");
  });
});

describe("V2JobDetailView", () => {
  it("renders AI tags and source CTA", () => {
    const html = renderToStaticMarkup(
      createElement(V2JobDetailView, { job: v2JobDetailFixture }),
    );
    expect(html).toContain("Informatique");
    expect(html).toContain("TypeScript");
    expect(html).toContain("Offre d’origine");
    expect(html).toContain("Éléments repérés par l’IA");
  });
});

describe("v2 page wiring", () => {
  it("uses v2 views and latest jobs on /", () => {
    const page = readFileSync(join(root, "app/(v2)/page.tsx"), "utf8");
    expect(page).toContain("V2LandingView");
    expect(page).toContain("listJobs");
    expect(page).toContain('sort: "added_at"');
  });
});
