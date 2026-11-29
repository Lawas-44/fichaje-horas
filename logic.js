// Pure functions: no DOM, no storage. Sessions are {id, start, end|null} with epoch-ms numbers.

export const HOUR = 3600000;

export const startOfDay = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
// Weeks start on Monday.
export const startOfWeek = (t) => { const d = new Date(startOfDay(t)); return addDays(d.getTime(), -((d.getDay() + 6) % 7)); };
export const startOfMonth = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), 1).getTime(); };
export const addMonths = (t, n) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth() + n, 1).getTime(); };

// Milliseconds of a session that fall inside [from, to). An open session runs until `now`.
export function overlap(s, from, to, now) {
  const a = Math.max(s.start, from);
  const b = Math.min(s.end ?? now, to);
  return Math.max(0, b - a);
}

export const totalIn = (sessions, from, to, now) =>
  sessions.reduce((sum, s) => sum + overlap(s, from, to, now), 0);

export function dayTotals(sessions, weekStart, now) {
  return Array.from({ length: 7 }, (_, i) => {
    const from = addDays(weekStart, i);
    return totalIn(sessions, from, addDays(from, 1), now);
  });
}

export function weekTotals(sessions, count, now) {
  const first = addDays(startOfWeek(now), -7 * (count - 1));
  return Array.from({ length: count }, (_, i) => {
    const from = addDays(first, 7 * i);
    return { from, ms: totalIn(sessions, from, addDays(from, 7), now) };
  });
}

export function monthTotals(sessions, count, now) {
  const first = addMonths(startOfMonth(now), -(count - 1));
  return Array.from({ length: count }, (_, i) => {
    const from = addMonths(first, i);
    return { from, ms: totalIn(sessions, from, addMonths(from, 1), now) };
  });
}

const pad = (n) => String(n).padStart(2, '0');

// 31860000 -> "8 h 51"
export function fmtHM(ms) {
  const m = Math.round(ms / 60000);
  return `${Math.floor(m / 60)} h ${pad(m % 60)}`;
}

// 31860000 -> "08:51:00"
export function fmtClock(ms) {
  const s = Math.floor(ms / 1000);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}

export function fmtTime(t) {
  const d = new Date(t);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fmtDate(t) {
  const d = new Date(t);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Value for <input type="datetime-local"> (local time, minute precision).
export const toInputValue = (t) => `${fmtDate(t)}T${fmtTime(t)}`;
export const fromInputValue = (v) => new Date(v).getTime();

// "1.850,50" | "1850.5" | "1 850 €" -> number; NaN when invalid or negative.
export function parseMoney(text) {
  let s = String(text).replace(/[€\s]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, '');
  const n = s === '' ? NaN : Number(s);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

export const fmtEur = (n) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' }).format(n);

// "2026-11" -> "nov 2026"
export function fmtMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  return `${new Intl.DateTimeFormat('es', { month: 'short' }).format(new Date(y, m - 1, 1)).replace('.', '')} ${y}`;
}

// Net pay per month for the last `count` months, same shape as monthTotals ({from, ms}); ms holds euros.
export function payByMonth(pays, count, now) {
  const first = addMonths(startOfMonth(now), -(count - 1));
  return Array.from({ length: count }, (_, i) => {
    const from = addMonths(first, i);
    const d = new Date(from);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { from, ms: pays.filter((p) => p.month === key).reduce((n, p) => n + p.net, 0) };
  });
}

// Semicolon separated so Spanish-locale Excel opens it in columns.
export function toCSV(sessions, now) {
  const rows = [...sessions].sort((a, b) => a.start - b.start).map((s) => {
    const open = s.end == null;
    const ms = (s.end ?? now) - s.start;
    return [fmtDate(s.start), fmtTime(s.start), open ? '' : fmtTime(s.end), (ms / HOUR).toFixed(2).replace('.', ',')].join(';');
  });
  return ['fecha;entrada;salida;horas', ...rows].join('\r\n') + '\r\n';
}
