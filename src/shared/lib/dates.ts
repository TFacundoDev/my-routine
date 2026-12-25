/**
 * Fechas como "claves de día" en formato YYYY-MM-DD, siempre en hora local.
 * Usar strings evita los errores de zona horaria de Date al guardar y comparar días.
 */
export type DateKey = string;

const DAY_MS = 24 * 60 * 60 * 1000;

const WEEKDAYS_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
const WEEKDAYS_SHORT = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

const pad = (n: number) => String(n).padStart(2, "0");

function toDateKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** El día, en hora local, de un momento guardado como ISO (que va en UTC: a la noche ya es "mañana"). */
export function dayOf(iso: string): DateKey {
  return toDateKey(new Date(iso));
}

export function todayKey(now: Date = new Date()): DateKey {
  return toDateKey(now);
}

function parseDateKey(key: DateKey): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/** Si el día está en el rango, incluidos los extremos. */
export function isBetween(day: DateKey, from: DateKey, to: DateKey): boolean {
  return day >= from && day <= to;
}

export function addDays(key: DateKey, days: number): DateKey {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

/** Días entre dos fechas (b - a). */
export function daysBetween(a: DateKey, b: DateKey): number {
  return Math.round((parseDateKey(b).getTime() - parseDateKey(a).getTime()) / DAY_MS);
}

/** 0 = lunes … 6 = domingo. */
export function weekdayIndex(key: DateKey): number {
  return (parseDateKey(key).getDay() + 6) % 7;
}

export function isWeekend(key: DateKey): boolean {
  return weekdayIndex(key) >= 5;
}

export function startOfWeek(key: DateKey): DateKey {
  return addDays(key, -weekdayIndex(key));
}

export function weekDays(weekStart: DateKey): DateKey[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

export function weekdayLong(key: DateKey): string {
  return WEEKDAYS_LONG[weekdayIndex(key)] ?? "";
}

export function weekdayShort(key: DateKey): string {
  return WEEKDAYS_SHORT[weekdayIndex(key)] ?? "";
}

/** Las partes de una fecha, para mostrarlas por separado: "Monday", "Nov" y 30. */
export function dayParts(key: DateKey): { weekday: string; month: string; day: number } {
  const d = parseDateKey(key);
  return { weekday: weekdayLong(key), month: MONTHS[d.getMonth()] ?? "", day: d.getDate() };
}

/** "Mon, Nov 30" */
export function formatDayShort(key: DateKey): string {
  const { weekday, month, day } = dayParts(key);
  return `${weekday.slice(0, 3)}, ${month} ${day}`;
}

/** "23 al 29 de noviembre" */
export function formatWeekRange(weekStart: DateKey): string {
  const a = parseDateKey(weekStart);
  const b = parseDateKey(addDays(weekStart, 6));
  const monthA = MONTHS[a.getMonth()];
  const monthB = MONTHS[b.getMonth()];
  return monthA === monthB
    ? `${monthA} ${a.getDate()} – ${b.getDate()}`
    : `${monthA} ${a.getDate()} – ${monthB} ${b.getDate()}`;
}

/** "HH:MM" → minutos desde la medianoche. Devuelve null si el formato es inválido. */
export function timeToMinutes(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

export function minutesOfDay(now: Date): number {
  return now.getHours() * 60 + now.getMinutes();
}

export function formatClock(now: Date): string {
  return `${now.getHours()}:${pad(now.getMinutes())}`;
}

/** Una fecha cercana (la próxima semana) se destaca. */
export const isSoon = (days: number): boolean => days <= 7;

/** "Hoy", "Mañana" o "en N días". */
export function describeDaysLeft(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `in ${days} days`;
}
