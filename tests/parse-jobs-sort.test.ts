import { describe, expect, it } from "vitest";

import { parseJobsSort } from "@/lib/jobs-query-string";

describe("parseJobsSort", () => {
  it("defaults to added_at", () => {
    expect(parseJobsSort("")).toBe("added_at");
    expect(parseJobsSort("bogus")).toBe("added_at");
    expect(parseJobsSort("added_at")).toBe("added_at");
  });

  it("accepts publish_at", () => {
    expect(parseJobsSort("publish_at")).toBe("publish_at");
    expect(parseJobsSort("PUBLISH_AT")).toBe("publish_at");
  });
});
