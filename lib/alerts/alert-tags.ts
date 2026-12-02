import { normalizeKeywords } from "@/lib/mappers/map-alert-filters";

/** Append a tag below the existing ones (trim, dedupe, caps from the mapper). */
export function addTag(tags: string[], raw: string): string[] {
  return normalizeKeywords([...tags, raw]);
}

export function removeTag(tags: string[], tag: string): string[] {
  return tags.filter((t) => t !== tag);
}
