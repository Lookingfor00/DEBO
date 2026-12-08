import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";

import { jobDetailFixture } from "@/components/jobs/fixtures";
import { JobDetailView } from "@/components/jobs/job-detail-view";

describe("JobDetailView", () => {
  it("renders markdown without raw HTML", () => {
    const html = renderToStaticMarkup(
      createElement(JobDetailView, { job: jobDetailFixture }),
    );
    expect(html).toContain("<h2>");
    expect(html).toContain("Mission");
    expect(html).not.toContain("dangerouslySetInnerHTML");
    expect(html).not.toContain("<script>alert(1)</script>");
  });

  it("links back to the list", () => {
    const html = renderToStaticMarkup(
      createElement(JobDetailView, { job: jobDetailFixture }),
    );
    expect(html).toContain('href="/jobs"');
  });

  it("renders classification tags when present", () => {
    const html = renderToStaticMarkup(
      createElement(JobDetailView, { job: jobDetailFixture }),
    );
    expect(html).toContain("Tags");
    expect(html).toContain("Informatique");
    expect(html).toContain("Développement logiciel");
    expect(html).toContain("TypeScript");
    expect(html).toContain("React");
    expect(html).toContain("bac+3");
  });

  it("hides the tags section when classification is missing", () => {
    const html = renderToStaticMarkup(
      createElement(JobDetailView, {
        job: { ...jobDetailFixture, classification: null },
      }),
    );
    expect(html).not.toContain(">Tags<");
    expect(html).not.toContain("TypeScript");
  });
});
