export const MAX_SECTORS = 10;
export const MAX_SUBSECTORS = 30;

export type SectorSelection = {
  sectorIds: string[];
  subsectorIds: string[];
};

export function addSector(
  selection: SectorSelection,
  sectorId: string,
): SectorSelection {
  const id = sectorId.trim();
  if (
    !id ||
    selection.sectorIds.includes(id) ||
    selection.sectorIds.length >= MAX_SECTORS
  ) {
    return selection;
  }
  return { ...selection, sectorIds: [...selection.sectorIds, id] };
}

/** Remove a sector and the sub-sectors that belong to it. */
export function removeSector(
  selection: SectorSelection,
  sectorId: string,
  subsectorIdsOfSector: string[],
): SectorSelection {
  return {
    sectorIds: selection.sectorIds.filter((id) => id !== sectorId),
    subsectorIds: selection.subsectorIds.filter(
      (id) => !subsectorIdsOfSector.includes(id),
    ),
  };
}

export function toggleSubsector(
  selection: SectorSelection,
  subsectorId: string,
): SectorSelection {
  if (selection.subsectorIds.includes(subsectorId)) {
    return {
      ...selection,
      subsectorIds: selection.subsectorIds.filter((id) => id !== subsectorId),
    };
  }
  if (selection.subsectorIds.length >= MAX_SUBSECTORS) {
    return selection;
  }
  return {
    ...selection,
    subsectorIds: [...selection.subsectorIds, subsectorId],
  };
}
