import { describe, expect, it } from "vitest";

import { jobListFiltersFixture } from "@/components/jobs/fixtures";
import { jobListQueryString } from "@/lib/jobs-query-string";

describe("jobListQueryString", () => {
  it("uses /jobs as the list base path", () => {
    expect(jobListQueryString(jobListFiltersFixture)).toBe("/jobs");
    expect(
      jobListQueryString({ ...jobListFiltersFixture, q: "dev", offset: 20 }),
    ).toBe("/jobs?q=dev&offset=20");
  });

  it("includes sort=publish_at when not default", () => {
    expect(
      jobListQueryString({ ...jobListFiltersFixture, sort: "publish_at" }),
    ).toBe("/jobs?sort=publish_at");
  });

  it("omits sort when default added_at", () => {
    expect(
      jobListQueryString({ ...jobListFiltersFixture, sort: "added_at" }),
    ).toBe("/jobs");
  });
});
