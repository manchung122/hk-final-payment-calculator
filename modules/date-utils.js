// Shared date-only utilities decoupled from DOM and local timezones (S6-L02).
const MS_PER_DAY = 86400000;

const integerFormatter = new Intl.NumberFormat("en-HK", {
  maximumFractionDigits: 0,
});

export function isValidDateString(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith("0000")
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Returns total inclusive calendar days between two YYYY-MM-DD dates, or null if invalid.
export function getInclusiveCalendarDays(startDate, endDate) {
  if (!isValidDateString(startDate) || !isValidDateString(endDate) || endDate < startDate) {
    return null;
  }

  const [sy, sm, sd] = startDate.split("-").map(Number);
  const [ey, em, ed] = endDate.split("-").map(Number);
  const startUtcDay = Math.floor(Date.UTC(sy, sm - 1, sd) / MS_PER_DAY);
  const endUtcDay = Math.floor(Date.UTC(ey, em - 1, ed) / MS_PER_DAY);
  return endUtcDay - startUtcDay + 1;
}

// Informational-only calendar-day service display; not a statutory service determination.
export function formatInformationalLengthOfService(startDate, endDate) {
  const days = getInclusiveCalendarDays(startDate, endDate);
  if (days === null) {
    return "—";
  }

  const unit = days === 1 ? "calendar day" : "calendar days";
  return `${integerFormatter.format(days)} ${unit} (informational only; not a statutory service determination)`;
}
