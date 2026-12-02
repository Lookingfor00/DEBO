import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const sql = readFileSync(
  join(
    dirname(fileURLToPath(import.meta.url)),
    "../docs/sql/012_jobboard_alert_filters_v2.sql",
  ),
  "utf8",
);

describe("012_jobboard_alert_filters_v2.sql", () => {
  it("adds list, experience, and taxonomy columns to alert_filters", () => {
    expect(sql).toContain("jobboard.alert_filters");
    expect(sql).toMatch(/keywords_list text\[\] not null default '\{\}'/);
    expect(sql).toMatch(/experience_min int/);
    expect(sql).toMatch(/experience_max int/);
    expect(sql).toMatch(/sector_ids text\[\] not null default '\{\}'/);
    expect(sql).toMatch(/subsector_ids text\[\] not null default '\{\}'/);
  });

  it("checks experience_max is not below experience_min", () => {
    expect(sql).toMatch(/experience_max >= experience_min/);
  });

  it("migrates the legacy keywords text into keywords_list", () => {
    expect(sql).toMatch(/update jobboard\.alert_filters/i);
    expect(sql).toMatch(/regexp_split_to_array/);
  });

  it("is idempotent and does not touch engine tables or anon grants", () => {
    expect(sql).toMatch(/add column if not exists keywords_list/);
    expect(sql).not.toMatch(/grant\s+[\w,\s]+\s+to\s+anon\b/i);
    expect(sql).not.toMatch(/\balter\s+table\s+public\.(items|jobs)\b/i);
    expect(sql).not.toMatch(/\b(alter|drop)\b.{0,80}pipeline_/i);
    expect(sql).not.toMatch(/drop column/i);
  });
});
