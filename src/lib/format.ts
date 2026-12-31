const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function todayKey(d: Date = new Date()): string {
  return toKey(d);
}

export function toKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(d: Date, n: number): Date {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

export function shiftKey(key: string, n: number): string {
  return toKey(addDays(fromKey(key), n));
}

export function formatShort(key: string): string {
  const d = fromKey(key);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function formatMedium(key: string): string {
  const d = fromKey(key);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatMonth(key: string): string {
  const d = fromKey(key);
  return `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][d.getMonth()]} ${d.getFullYear()}`;
}

export function relativeDay(key: string, today: string = todayKey()): string {
  if (key === today) return "Today";
  if (key === shiftKey(today, -1)) return "Yesterday";
  if (key === shiftKey(today, 1)) return "Tomorrow";
  return formatShort(key);
}

export function dayName(key: string): string {
  return DAYS[fromKey(key).getDay()];
}

export function dayLong(key: string): string {
  return DAYS_LONG[fromKey(key).getDay()];
}

export function greeting(date: Date = new Date()): string {
  const h = date.getHours();
  if (h < 5) return "Up late";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function formatTime(ts: number): string {
  const d = new Date(ts);
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "pm" : "am";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${m} ${ampm}`;
}

export function formatClock(time?: string): string {
  if (!time) return "";
  const [hStr, mStr] = time.split(":");
  const h = Number(hStr);
  const ampm = h >= 12 ? "pm" : "am";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${mStr} ${ampm}`;
}

export function daysBetween(a: number, b: number): number {
  return Math.max(0, Math.round((b - a) / 86400000));
}

export function pluralize(n: number, one: string, many?: string): string {
  return `${n} ${n === 1 ? one : many || one + "s"}`;
}

export function scheduleLabel(days: number[]): string {
  const sorted = [...new Set(days)].sort((a, b) => a - b);
  if (sorted.length === 7) return "Every day";
  if (sorted.length === 0) return "No days";
  const key = sorted.join(",");
  const map: Record<string, string> = {
    "1,2,3,4,5": "Weekdays",
    "0,6": "Weekends",
    "1,3,5": "Mon · Wed · Fri",
    "2,4,6": "Tue · Thu · Sat",
    "0,2,4": "Sun · Tue · Thu",
    "1,4": "Mon · Thu",
    "0,3": "Sun · Wed",
  };
  if (map[key]) return map[key];
  return sorted.map((d) => DAYS[d]).join(" · ");
}
