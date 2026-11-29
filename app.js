import {
  HOUR, startOfDay, addDays, startOfWeek, startOfMonth, addMonths, totalIn, dayTotals, weekTotals, monthTotals,
  fmtHM, fmtClock, fmtTime, toInputValue, fromInputValue, toCSV, overlap,
} from './logic.js';
import { renderPay, togglePayForm } from './pay.js';

const KEY = 'fichaje.v1';
const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';

let sessions = load();
let storageOk = true;

// ?demo previews the app with synthetic weekday sessions (09:00-17:30 style); never saved.
const DEMO = new URLSearchParams(location.search).has('demo');
if (DEMO) {
  const today = startOfDay(Date.now());
  sessions = [];
  for (let i = 1; i <= 130; i++) {
    const d = addDays(today, -i);
    if ([0, 6].includes(new Date(d).getDay())) continue;
    const m = (i * 37) % 50;
    sessions.push({ id: 'd' + i, start: d + 8 * HOUR + m * 60000, end: d + 16.5 * HOUR + ((i * 13) % 70) * 60000 });
  }
  save = () => {};
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((s) => Number.isFinite(s.start)) : [];
  } catch { return []; }
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(sessions)); storageOk = true; }
  catch { storageOk = false; }
}

const openSession = () => sessions.find((s) => s.end == null);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fmtH = (ms) => (Math.round((ms / HOUR) * 10) / 10).toString().replace('.', ',') + ' h';
const dayName = new Intl.DateTimeFormat('es', { weekday: 'short' });
const dayLong = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' });
const dayShort = new Intl.DateTimeFormat('es', { weekday: 'short', day: 'numeric', month: 'short' });
const monthName = new Intl.DateTimeFormat('es', { month: 'short' });

/* ---------- Hoy ---------- */

function punch() {
  const now = Date.now();
  const cur = openSession();
  if (cur) cur.end = now;
  else sessions.push({ id: uid(), start: now, end: null });
  save();
  render();
}

function renderHoy(now) {
  const cur = openSession();
  document.body.classList.toggle('is-in', !!cur);
  $('status').textContent = cur ? `Dentro desde ${fmtTime(cur.start)}` : 'Fuera';
  $('date').textContent = dayLong.format(now);
  $('punch').textContent = cur ? 'Fichar salida' : 'Fichar entrada';

  const today = startOfDay(now);
  const todayMs = totalIn(sessions, today, addDays(today, 1), now);
  $('clock').textContent = fmtClock(cur ? now - cur.start : todayMs);
  $('clock-label').textContent = cur ? 'Jornada en curso' : 'Total de hoy';
  $('demo').hidden = $('demo2').hidden = !DEMO;
  renderToday(today, now);
  $('t-hoy').textContent = fmtHM(todayMs);
  $('t-sem').textContent = fmtHM(totalIn(sessions, startOfWeek(now), addDays(startOfWeek(now), 7), now));
  $('t-mes').textContent = fmtHM(totalIn(sessions, startOfMonth(now), addMonths(startOfMonth(now), 1), now));

  const notice = $('notice');
  const stale = cur && now - cur.start > 16 * HOUR;
  notice.hidden = !stale && storageOk;
  notice.className = 'notice error';
  if (stale) notice.textContent = 'La entrada abierta tiene más de 16 horas. Corrígela en Historial.';
  else if (!storageOk) notice.textContent = 'No se pueden guardar los datos en este navegador.';

  renderStrip(now);
}

function renderToday(day, now) {
  const rows = sessions.filter((s) => overlap(s, day, day + 24 * HOUR, now) > 0).sort((a, b) => a.start - b.start);
  const box = $('today');
  box.replaceChildren();
  if (!rows.length) { box.append(el('p', { class: 'none' }, 'Sin fichajes hoy')); return; }
  for (const s of rows) {
    const live = s.end == null;
    const r = el('div', { class: live ? 'r live' : 'r' });
    r.append(el('span', {}, `${fmtTime(s.start)} – ${live ? 'en curso' : fmtTime(s.end)}`), el('b', {}, fmtHM((s.end ?? now) - s.start)));
    box.append(r);
  }
}

// Horario de hoy: columnas de 06 a 22 h, una barra por jornada.
function renderStrip(now) {
  const W = 342, H0 = 6, H1 = 22, left = 0, top = 8, barH = 24;
  const px = W / (H1 - H0);
  const day = startOfDay(now);
  const x = (t) => Math.min(W, Math.max(0, ((t - day) / HOUR - H0) * px));
  let html = '';
  for (let h = H0; h <= H1; h++) {
    const gx = (h - H0) * px;
    html += `<line class="grid" x1="${gx}" x2="${gx}" y1="${top}" y2="${top + barH + 8}"/>`;
    if (h % 2 === 0) html += `<text x="${h === H1 ? W : gx}" y="${top + barH + 22}"${h === H1 ? ' text-anchor="end"' : ''}>${String(h).padStart(2, '0')}</text>`;
  }
  for (const s of sessions) {
    if (overlap(s, day, day + 24 * HOUR, now) <= 0) continue;
    const a = x(s.start), b = x(s.end ?? now);
    html += `<rect class="bar${s.end == null ? ' live' : ''}" x="${a}" y="${top}" width="${Math.max(2, b - a)}" height="${barH}"/>`;
  }
  const el = $('strip');
  el.innerHTML = html;
  const total = totalIn(sessions, day, day + 24 * HOUR, now);
  el.setAttribute('aria-label', `Horario de hoy: ${fmtHM(total)} trabajadas`);
}

/* ---------- Gráficos ---------- */

function bars(svg, items, { scale, unit, aria = fmtHM }) {
  const W = 342, H = 170, base = 140, gap = 8;
  const n = items.length;
  const bw = (W - gap * (n - 1)) / n;
  const max = Math.max(...items.map((i) => i.ms), 1);
  const k = scale ?? 110 / max;
  let html = `<line class="base" x1="0" x2="${W}" y1="${base}" y2="${base}"/>`;
  items.forEach((it, i) => {
    const h = Math.min(it.ms * k, 120);
    const x = i * (bw + gap);
    const cls = it.live ? 'b live' : it.now ? 'b now' : 'b';
    if (it.ms > 0) html += `<rect class="${cls}" x="${x}" y="${base - h}" width="${bw}" height="${h}"/>`;
    if (it.ms > 0) html += `<text class="val" x="${x + bw / 2}" y="${base - h - 6}" text-anchor="middle">${unit(it.ms)}</text>`;
    html += `<text x="${x + bw / 2}" y="${base + 18}" text-anchor="middle">${it.label}</text>`;
  });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = html;
  svg.setAttribute('aria-label', `${svg.getAttribute('aria-label').split(':')[0]}: ` + items.map((i) => `${i.label} ${aria(i.ms)}`).join(', '));
}

function renderGraficos(now) {
  const live = !!openSession();
  const wk = startOfWeek(now);
  const dayIdx = Math.floor((startOfDay(now) - wk) / 86400000 + 0.5);
  bars($('c-dia'), dayTotals(sessions, wk, now).map((ms, i) => ({
    ms, label: dayName.format(addDays(wk, i)).slice(0, 3), now: i === dayIdx, live: live && i === dayIdx,
  })), { scale: 12 / HOUR, unit: fmtHM });
  const weeks = weekTotals(sessions, 8, now);
  bars($('c-sem'), weeks.map((w, i) => ({
    ms: w.ms, label: new Date(w.from).getDate() + '/' + (new Date(w.from).getMonth() + 1), now: i === 7, live: live && i === 7,
  })), { unit: fmtH });
  const months = monthTotals(sessions, 6, now);
  bars($('c-mes'), months.map((m, i) => ({
    ms: m.ms, label: monthName.format(m.from).replace('.', ''), now: i === 5, live: live && i === 5,
  })), { unit: fmtH });
}

/* ---------- Historial ---------- */

const el = (tag, attrs = {}, text) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  return e;
};

let openId = null;
let shown = 40;

function renderHistorial(now) {
  const list = $('list');
  list.replaceChildren();
  if (!sessions.length) {
    list.append(el('p', { class: 'empty' }, 'Todavía no hay jornadas. Ficha tu primera entrada en Hoy o añade una jornada.'));
    return;
  }
  let lastDay = null;
  const sorted = [...sessions].sort((a, b) => b.start - a.start);
  for (const s of sorted.slice(0, shown)) {
    const day = startOfDay(s.start);
    if (day !== lastDay) { list.append(el('h2', { class: 'day' }, dayShort.format(s.start))); lastDay = day; }
    list.append(sessionRow(s, now));
  }
  if (sorted.length > shown) {
    const more = el('button', { type: 'button', class: 'btn more' }, `Ver anteriores (${sorted.length - shown})`);
    more.addEventListener('click', () => { shown += 40; render(); });
    list.append(more);
  }
}

function sessionRow(s, now) {
  const d = el('details');
  if (s.id === openId) d.open = true;
  d.addEventListener('toggle', () => { if (d.open) openId = s.id; else if (openId === s.id) openId = null; });

  const sum = el('summary');
  sum.append(el('span', {}, `${fmtTime(s.start)} – ${s.end == null ? 'en curso' : fmtTime(s.end)}`));
  sum.append(el('span', s.end == null ? { class: 'open' } : { class: 'hm' }, s.end == null ? 'Abierta' : fmtHM(s.end - s.start)));
  d.append(sum);

  const form = el('form', { class: 'edit' });
  const mk = (label, name, val) => {
    const l = el('label', {}, label);
    const i = el('input', { type: 'datetime-local', name, value: val ?? '' });
    l.append(i);
    return l;
  };
  form.append(mk('Entrada', 'start', toInputValue(s.start)), mk('Salida (vacío si sigue dentro)', 'end', s.end == null ? '' : toInputValue(s.end)));
  const msg = el('p', { class: 'notice error', role: 'alert', hidden: '' });
  const row = el('div', { class: 'row' });
  const ok = el('button', { type: 'submit', class: 'btn fill' }, 'Guardar');
  const del = el('button', { type: 'button', class: 'btn danger' }, 'Eliminar');
  let armed = false;
  del.addEventListener('click', () => {
    if (!armed) { armed = true; del.textContent = 'Confirmar eliminación'; return; }
    sessions = sessions.filter((x) => x.id !== s.id);
    openId = null;
    save(); render();
  });
  row.append(ok, del);
  form.append(msg, row);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const start = fromInputValue(form.start.value);
    const end = form.end.value ? fromInputValue(form.end.value) : null;
    const other = sessions.some((x) => x.id !== s.id && x.end == null);
    let err = '';
    if (!Number.isFinite(start)) err = 'Indica la hora de entrada.';
    else if (end != null && !(end > start)) err = 'La salida debe ser posterior a la entrada.';
    else if (end == null && other) err = 'Ya hay otra jornada abierta. Indica una salida.';
    msg.hidden = !err;
    msg.textContent = err;
    if (err) return;
    s.start = start; s.end = end;
    openId = null;
    save(); render();
  });
  d.append(form);
  return d;
}

function addSession() {
  const day = startOfDay(Date.now());
  const s = { id: uid(), start: day + 9 * HOUR, end: day + 17 * HOUR };
  sessions.push(s);
  openId = s.id;
  save(); render();
  document.querySelector('details[open]')?.scrollIntoView({ block: 'center' });
}

function exportCSV() {
  const blob = new Blob(['﻿' + toCSV(sessions, Date.now())], { type: 'text/csv;charset=utf-8' });
  const a = el('a', { href: URL.createObjectURL(blob), download: 'fichaje-horas.csv' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// PDF: the browser's print dialog saves it ("Guardar como PDF").
function exportPDF() {
  const now = Date.now();
  const rep = $('report');
  const rows = [...sessions].sort((a, b) => a.start - b.start).map((s) =>
    `<tr><td>${dayShort.format(s.start)}</td><td>${fmtTime(s.start)}</td><td>${s.end == null ? '—' : fmtTime(s.end)}</td><td>${fmtHM((s.end ?? now) - s.start)}</td></tr>`).join('');
  const total = sessions.reduce((n, s) => n + (s.end ?? now) - s.start, 0);
  rep.innerHTML = `<h1>Fichaje · horas trabajadas</h1><p>Generado el ${dayLong.format(now)}</p>
    <table><thead><tr><th>Día</th><th>Entrada</th><th>Salida</th><th>Horas</th></tr></thead><tbody>${rows}
    <tr class="tot"><td colspan="3">Total</td><td>${fmtHM(total)}</td></tr></tbody></table>`;
  window.print();
}

/* ---------- Navegación y bucle ---------- */

const TABS = ['hoy', 'graficos', 'sueldo', 'historial'];

function showTab() {
  const t = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'hoy';
  for (const name of TABS) $('v-' + name).hidden = name !== t;
  document.querySelectorAll('.tabs a').forEach((a) => {
    if (a.dataset.tab === t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
  render();
}

function render() {
  const now = Date.now();
  const t = TABS.find((n) => !$('v-' + n).hidden);
  $('demo').hidden = $('demo2').hidden = !DEMO;
  if (t === 'hoy') renderHoy(now);
  else if (t === 'graficos') renderGraficos(now);
  else if (t === 'sueldo') renderPay({ $, el, bars, redraw: render });
  else if (t === 'historial') renderHistorial(now);
}

// Tema: sigue al sistema hasta que se pulsa el botón; entonces queda fijado. index.html lo aplica antes del primer pintado.
const dark = matchMedia('(prefers-color-scheme: dark)');
function effectiveTheme() {
  const t = document.documentElement.dataset.theme;
  return t === 'light' || t === 'dark' ? t : dark.matches ? 'dark' : 'light';
}
function syncThemeButton() {
  const mode = effectiveTheme();
  $('theme').dataset.mode = mode;
  $('theme').setAttribute('aria-label', mode === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
}
$('theme').addEventListener('click', () => {
  const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('fichaje.theme', next); } catch {}
  syncThemeButton();
});
dark.addEventListener('change', syncThemeButton);
syncThemeButton();

$('punch').addEventListener('click', punch);
$('add').addEventListener('click', addSession);
$('pay-add').addEventListener('click', () => { togglePayForm(); render(); });
$('csv').addEventListener('click', exportCSV);
$('pdf').addEventListener('click', exportPDF);
window.addEventListener('hashchange', showTab);
window.addEventListener('storage', (e) => { if (e.key === KEY) { sessions = load(); render(); } });

// Tick once per second only while on Hoy and the page is visible.
setInterval(() => {
  if (!document.hidden && !$('v-hoy').hidden) renderHoy(Date.now());
}, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });

showTab();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
