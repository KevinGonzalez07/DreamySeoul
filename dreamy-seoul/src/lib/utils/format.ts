const moneyFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatMXN(value: number): string {
  return moneyFormatter.format(value);
}

/** event_date llega como "YYYY-MM-DD". Se interpreta en UTC para evitar desfases. */
function toDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function formatEventDate(date: string): string {
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(toDate(date));
}

export function getEventDateParts(date: string): { day: string; month: string } {
  const d = toDate(date);
  return {
    day: new Intl.DateTimeFormat("es-MX", { day: "numeric", timeZone: "UTC" }).format(d),
    month: new Intl.DateTimeFormat("es-MX", { month: "short", timeZone: "UTC" })
      .format(d)
      .replace(".", ""),
  };
}

/** "17:00:00" -> "17:00 h" */
export function formatEventTime(time: string): string {
  return `${time.slice(0, 5)} h`;
}

/** Fecha de hoy en formato YYYY-MM-DD (zona horaria de México). */
export function getTodayISO(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());
}