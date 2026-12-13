import { describe, expect, it } from "vitest";

import { jobListFiltersFixture } from "@/components/jobs/fixtures";
import { jobListQueryString } from "@/lib/jobs-query-string";
import { prefixJobListItems, withPrefix } from "@/lib/site-paths";

describe("withPrefix", () => {
  it("leaves paths unchanged without a prefix", () => {
    expect(withPrefix("", "/jobs")).toBe("/jobs");
    expect(withPrefix("", "/")).toBe("/");
  });

  it("prefixes app paths for the v1 site", () => {
    expect(withPrefix("/v1", "/jobs")).toBe("/v1/jobs");
    expect(withPrefix("/v1", "/")).toBe("/v1");
    expect(withPrefix("/v1", "/jobs/abc")).toBe("/v1/jobs/abc");
  });

  it("does not prefix Auth0 routes", () => {
    expect(withPrefix("/v1", "/auth/login")).toBe("/auth/login");
    expect(withPrefix("/v1", "/auth/logout")).toBe("/auth/logout");
  });
});

describe("jobListQueryString basePath", () => {
  it("prefixes the jobs list path", () => {
    expect(jobListQueryString(jobListFiltersFixture, 0, "/v1")).toBe(
      "/v1/jobs",
    );
    expect(
      jobListQueryString(
        { ...jobListFiltersFixture, q: "dev", offset: 20 },
        20,
        "/v1",
      ),
    ).toBe("/v1/jobs?q=dev&offset=20");
  });
});

describe("prefixJobListItems", () => {
  it("prefixes item hrefs", () => {
    const items = prefixJobListItems(
      [{ ...{ id: "abc", title: "t", company: null, location: null, publishAt: null, addedAt: null, href: "/jobs/abc" } }],
      "/v1",
    );
    expect(items[0]?.href).toBe("/v1/jobs/abc");
  });
});
