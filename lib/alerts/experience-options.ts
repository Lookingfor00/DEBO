/** Years offered in the experience min/max selects (null = no limit). */
export const EXPERIENCE_YEARS_OPTIONS = [0, 1, 2, 3, 5, 7, 10, 15] as const;

export const MAX_ALERT_KEYWORDS = 20;
export const MAX_ALERT_KEYWORD_LENGTH = 60;

export function isExperienceYears(value: number): boolean {
  return (EXPERIENCE_YEARS_OPTIONS as readonly number[]).includes(value);
}

/** Both bounds optional; when both are set, max must not be below min. */
export function isExperienceRangeValid(
  min: number | null,
  max: number | null,
): boolean {
  return min === null || max === null || max >= min;
}

export function formatExperienceYears(years: number): string {
  if (years >= 15) {
    return "15 ans et plus";
  }
  if (years === 0) {
    return "Débutant (0 an)";
  }
  return years === 1 ? "1 an" : `${years} ans`;
}
