import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const sql = readFileSync(
  join(
    dirname(fileURLToPath(import.meta.url)),
    "../docs/sql/004_jobboard_postgrest_schema.sql",
  ),
  "utf8",
);

describe("004_jobboard_postgrest_schema.sql", () => {
  it("exposes the jobboard schema to PostgREST via the authenticator role", () => {
    expect(sql).toMatch(
      /alter role authenticator set pgrst\.db_schemas to '[^']*\bjobboard\b[^']*'/,
    );
    expect(sql).toContain("notify pgrst, 'reload config'");
  });

  it("does not grant anon (S11)", () => {
    expect(sql).not.toMatch(/grant\s+[\w,\s]+\s+to\s+anon\b/i);
  });
});
