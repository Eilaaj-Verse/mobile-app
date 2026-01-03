import { differenceInYears, format, isValid } from "date-fns";

export type DateInput = Date | string | number | null | undefined;

export function parseDateInput(value: DateInput): Date | null {
  if (value == null) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (!isValid(date)) return null;
  return date;
}

export function formatDob(value: DateInput, pattern = "dd MMM yyyy"): string {
  const date = parseDateInput(value);
  if (!date) return "";
  return format(date, pattern);
}

export function getAgeFromDob(value: DateInput): number | null {
  const date = parseDateInput(value);
  if (!date) return null;
  const age = differenceInYears(new Date(), date);
  if (!Number.isFinite(age) || age < 0 || age > 130) return null;
  return age;
}

