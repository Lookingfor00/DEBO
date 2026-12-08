import taxonomy from "@/docs/alerts/job-categories-taxonomy-v0.json";

import { MAX_SECTORS, MAX_SUBSECTORS } from "@/lib/alerts/sector-selection";

export type TaxonomyOption = { id: string; label: string };

export type SectorOption = TaxonomyOption & {
  subsectors: TaxonomyOption[];
};

export type SectorSelectionResult =
  | { ok: true }
  | {
      ok: false;
      error:
        | "sector_invalid"
        | "subsector_invalid"
        | "subsector_sector_mismatch"
        | "too_many_selected";
    };

type TaxonomyCategory = {
  id: string;
  label: string;
  subcategories: { id: string; label: string }[];
};

const categories = (taxonomy as { categories: TaxonomyCategory[] }).categories;

const sectorIds = new Set(categories.map((c) => c.id));
const sectorBySubsector = new Map<string, string>(
  categories.flatMap((c) =>
    c.subcategories.map((s) => [s.id, c.id] as [string, string]),
  ),
);

export function listSectors(): TaxonomyOption[] {
  return categories.map(({ id, label }) => ({ id, label }));
}

export function listSubsectors(sectorId: string): TaxonomyOption[] {
  const category = categories.find((c) => c.id === sectorId);
  return (category?.subcategories ?? []).map(({ id, label }) => ({
    id,
    label,
  }));
}

/** Sectors with nested sub-sectors (labels only), for the selector UI. */
export function listSectorOptions(): SectorOption[] {
  return categories.map((c) => ({
    id: c.id,
    label: c.label,
    subsectors: c.subcategories.map(({ id, label }) => ({ id, label })),
  }));
}

export function isValidSector(id: string): boolean {
  return sectorIds.has(id);
}

export function isValidSubsector(id: string): boolean {
  return sectorBySubsector.has(id);
}

const sectorLabelById = new Map(categories.map((c) => [c.id, c.label]));
const subsectorLabelById = new Map(
  categories.flatMap((c) =>
    c.subcategories.map((s) => [s.id, s.label] as [string, string]),
  ),
);

/** French label for a sector id, or the raw id when unknown. */
export function labelForSector(id: string): string {
  return sectorLabelById.get(id) ?? id;
}

/** French label for a sub-sector id, or the raw id when unknown. */
export function labelForSubsector(id: string): string {
  return subsectorLabelById.get(id) ?? id;
}

/** Server-side check: known ids, each sub-sector under a selected sector, size caps. */
export function validateSectorSelection(
  selectedSectorIds: string[],
  selectedSubsectorIds: string[],
): SectorSelectionResult {
  if (
    selectedSectorIds.length > MAX_SECTORS ||
    selectedSubsectorIds.length > MAX_SUBSECTORS
  ) {
    return { ok: false, error: "too_many_selected" };
  }
  if (!selectedSectorIds.every(isValidSector)) {
    return { ok: false, error: "sector_invalid" };
  }
  if (!selectedSubsectorIds.every(isValidSubsector)) {
    return { ok: false, error: "subsector_invalid" };
  }
  const selected = new Set(selectedSectorIds);
  const allUnderSelected = selectedSubsectorIds.every((id) => {
    const parent = sectorBySubsector.get(id);
    return parent !== undefined && selected.has(parent);
  });
  if (!allUnderSelected) {
    return { ok: false, error: "subsector_sector_mismatch" };
  }
  return { ok: true };
}
