import {
  isExperienceYears,
  MAX_ALERT_KEYWORD_LENGTH,
  MAX_ALERT_KEYWORDS,
} from "@/lib/alerts/experience-options";
import type { AlertFiltersDto } from "@/lib/api/types";

export type AlertFiltersRow = {
  keywords_list?: string[] | null;
  keywords?: string | null;
  experience_min?: number | null;
  experience_max?: number | null;
  sector_ids?: string[] | null;
  subsector_ids?: string[] | null;
};

export type NormalizeFiltersResult =
  | { ok: true; value: AlertFiltersDto }
  | { ok: false; error: "experience_invalid" | "experience_range_invalid" };

const EMPTY_FILTERS: AlertFiltersDto = {
  keywords: [],
  experience_min: null,
  experience_max: null,
  sector_ids: [],
  subsector_ids: [],
};

/** Trim, drop blanks, dedupe case-insensitively, cap length and count. */
export function normalizeKeywords(input: unknown): string[] {
  if (!Array.isArray(input)) {
    return [];
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of input) {
    if (typeof raw !== "string") {
      continue;
    }
    const tag = raw.trim().slice(0, MAX_ALERT_KEYWORD_LENGTH);
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(tag);
    if (result.length >= MAX_ALERT_KEYWORDS) {
      break;
    }
  }
  return result;
}

/** Legacy single-string keywords → tag list (commas / whitespace). */
export function splitLegacyKeywords(value: string): string[] {
  return normalizeKeywords(value.split(/[,\s]+/));
}

function normalizeIdList(input: unknown): string[] {
  if (!Array.isArray(input)) {
    return [];
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of input) {
    if (typeof raw !== "string") {
      continue;
    }
    const id = raw.trim();
    if (id && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

type ParsedYears =
  | { ok: true; value: number | null }
  | { ok: false };

function parseYears(raw: unknown): ParsedYears {
  if (raw === null || raw === undefined) {
    return { ok: true, value: null };
  }
  if (typeof raw === "string") {
    if (raw.trim() === "") {
      return { ok: true, value: null };
    }
    const n = Number(raw);
    return Number.isInteger(n) && isExperienceYears(n)
      ? { ok: true, value: n }
      : { ok: false };
  }
  if (typeof raw === "number" && Number.isInteger(raw) && isExperienceYears(raw)) {
    return { ok: true, value: raw };
  }
  return { ok: false };
}

/** Validate untrusted filter input (JSON body or form fields). */
export function normalizeAlertFiltersInput(
  body: Record<string, unknown>,
): NormalizeFiltersResult {
  const keywordsInput =
    typeof body.keywords === "string"
      ? splitLegacyKeywords(body.keywords)
      : normalizeKeywords(body.keywords);

  const min = parseYears(body.experience_min);
  const max = parseYears(body.experience_max);
  if (!min.ok || !max.ok) {
    return { ok: false, error: "experience_invalid" };
  }
  if (min.value !== null && max.value !== null && max.value < min.value) {
    return { ok: false, error: "experience_range_invalid" };
  }

  return {
    ok: true,
    value: {
      keywords: keywordsInput,
      experience_min: min.value,
      experience_max: max.value,
      sector_ids: normalizeIdList(body.sector_ids),
      subsector_ids: normalizeIdList(body.subsector_ids),
    },
  };
}

/** DB row → DTO; falls back to the legacy `keywords` text when the list is empty. */
export function mapAlertFiltersRow(
  row: AlertFiltersRow | null | undefined,
): AlertFiltersDto {
  if (!row) {
    return { ...EMPTY_FILTERS };
  }
  const list = normalizeKeywords(row.keywords_list ?? []);
  const keywords =
    list.length > 0 ? list : splitLegacyKeywords(row.keywords ?? "");
  return {
    keywords,
    experience_min: row.experience_min ?? null,
    experience_max: row.experience_max ?? null,
    sector_ids: normalizeIdList(row.sector_ids ?? []),
    subsector_ids: normalizeIdList(row.subsector_ids ?? []),
  };
}
