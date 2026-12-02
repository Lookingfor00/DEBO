import { describe, expect, it } from "vitest";

import { parseJobsSort } from "@/lib/jobs-query-string";

describe("parseJobsSort", () => {
  it("defaults to publish_at", () => {
    expect(parseJobsSort("")).toBe("publish_at");
    expect(parseJobsSort("bogus")).toBe("publish_at");
    expect(parseJobsSort("publish_at")).toBe("publish_at");
  });

  it("accepts added_at", () => {
    expect(parseJobsSort("added_at")).toBe("added_at");
    expect(parseJobsSort("ADDED_AT")).toBe("added_at");
  });
});
