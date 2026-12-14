/** Calendar dates travel as YYYY-MM-DD and are stored as midnight UTC. */

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Current date in Nicaragua. The server can be in another time zone. */
export function todayInManagua(now = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: 'America/Managua' });
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return toIsoDate(date);
}

/** Waits between requests so the source does not receive them all at once. */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
