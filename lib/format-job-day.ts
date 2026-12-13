/** Stable day label from ISO / YYYY-MM-DD. */
export function formatJobDay(iso: string | null): string {
  if (!iso) {
    return "—";
  }
  const day = iso.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!match) {
    return iso;
  }
  return `${match[3]}/${match[2]}/${match[1]}`;
}
