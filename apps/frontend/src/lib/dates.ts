/** Dates travel as YYYY-MM-DD, without time or time zone. */

export const FIRST_DATE = "2012-01-01";

/** Current date in Nicaragua, where the rates are published. */
export function today(): string {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Managua",
  });
}

export function daysAgo(days: number): string {
  const date = new Date(today());
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

const longDate = new Intl.DateTimeFormat("es-NI", {
  dateStyle: "long",
  timeZone: "UTC",
});
const weekdayDate = new Intl.DateTimeFormat("es-NI", {
  dateStyle: "full",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("es-NI", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const dateTime = new Intl.DateTimeFormat("es-NI", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Managua",
});

export const formatLongDate = (date: string) => longDate.format(new Date(date));
/** "viernes 15 de marzo de 2019". The day name shows a swapped day and month. */
export const formatWeekdayDate = (date: string) =>
  weekdayDate.format(new Date(date)).replace(",", "");
export const isWeekend = (date: string) =>
  [0, 6].includes(new Date(date).getUTCDay());
export const formatShortDate = (date: string) =>
  shortDate.format(new Date(date));
export const formatDateTime = (instant: string) =>
  dateTime.format(new Date(instant));
