import { parseMoney, fmtEur, fmtMonth, payByMonth } from './logic.js';

// Payslip records live in localStorage; the attached files (PDF/image) live in IndexedDB, which holds large blobs.
const KEY = 'fichaje.pay.v1';
const MAX_BYTES = 10 * 1024 * 1024;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

let pays = load();
let adding = false;
let openId = null;

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((p) => /^\d{4}-\d{2}$/.test(p.month) && Number.isFinite(p.net)) : [];
  } catch { return []; }
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(pays)); return true; } catch { return false; }
}

let dbp;
const db = () => dbp ??= new Promise((ok, no) => {
  const r = indexedDB.open('fichaje', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('files');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
const tx = async (mode, fn) => {
  const d = await db();
  return new Promise((ok, no) => {
    const t = d.transaction('files', mode);
    const req = fn(t.objectStore('files'));
    t.oncomplete = () => ok(req.result);
    t.onerror = () => no(t.error);
  });
};
const putFile = (id, blob) => tx('readwrite', (s) => s.put(blob, id));
const getFile = (id) => tx('readonly', (s) => s.get(id));
const delFile = (id) => tx('readwrite', (s) => s.delete(id));

async function openFile(p) {
  const blob = await getFile(p.id);
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return true;
}

export function renderPay({ $, el, bars, redraw }) {
  const now = Date.now();
  const year = String(new Date(now).getFullYear());
  const sorted = [...pays].sort((a, b) => b.month.localeCompare(a.month));
  const thisYear = pays.filter((p) => p.month.startsWith(year));
  const sum = (list, f) => list.reduce((n, p) => n + (p[f] || 0), 0);

  const totals = $('pay-totals');
  totals.replaceChildren();
  for (const [label, value] of [
    ['Último neto', sorted.length ? fmtEur(sorted[0].net) : '—'],
    [`Neto ${year}`, fmtEur(sum(thisYear, 'net'))],
    [`Bruto ${year}`, fmtEur(sum(thisYear, 'gross'))],
  ]) {
    const d = el('div');
    d.append(el('dt', {}, label), el('dd', {}, value));
    totals.append(d);
  }

  const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0, useGrouping: 'always' });
  const monthName = new Intl.DateTimeFormat('es', { month: 'short' });
  bars($('c-pay'), payByMonth(pays, 6, now).map((m, i) => ({
    ms: m.ms, label: monthName.format(m.from).replace('.', ''), now: i === 5,
  })), { unit: (v) => `${nf.format(v)} €`, aria: fmtEur });

  $('pay-add').textContent = adding ? 'Cancelar' : 'Añadir nómina';
  const formBox = $('pay-form');
  formBox.replaceChildren();
  if (adding) formBox.append(payForm(null));

  const list = $('pay-list');
  list.replaceChildren();
  if (!sorted.length) {
    list.append(el('p', { class: 'empty' }, 'Todavía no hay nóminas. Pulsa Añadir nómina para registrar la primera y subir su archivo.'));
    return;
  }
  for (const p of sorted) list.append(payRow(p));

  function payRow(p) {
    const d = el('details');
    if (p.id === openId) d.open = true;
    d.addEventListener('toggle', () => { if (d.open) openId = p.id; else if (openId === p.id) openId = null; });
    const sum = el('summary');
    sum.append(el('span', {}, `${fmtMonth(p.month)}${p.fileName ? ' · archivo' : ''}`), el('span', { class: 'hm' }, fmtEur(p.net)));
    d.append(sum, payForm(p));
    return d;
  }

  function payForm(p) {
    const form = el('form', { class: 'edit' });
    const field = (label, attrs) => {
      const l = el('label', {}, label);
      l.append(el('input', attrs));
      return l;
    };
    form.append(
      field('Mes', { type: 'month', name: 'month', required: '', value: p?.month ?? new Date(now).toISOString().slice(0, 7) }),
      field('Neto (€)', { type: 'text', inputmode: 'decimal', name: 'net', required: '', value: p ? String(p.net).replace('.', ',') : '', placeholder: '1.850,00' }),
      field('Bruto (€, opcional)', { type: 'text', inputmode: 'decimal', name: 'gross', value: p?.gross ? String(p.gross).replace('.', ',') : '', placeholder: '2.400,00' }),
      field(p?.fileName ? `Archivo: ${p.fileName} (elige otro para reemplazarlo)` : 'Archivo de la nómina (PDF o imagen, máx. 10 MB)', { type: 'file', name: 'file', accept: 'application/pdf,image/*' }),
    );
    const msg = el('p', { class: 'notice error', role: 'alert', hidden: '' });
    const row = el('div', { class: 'row' });
    row.append(el('button', { type: 'submit', class: 'btn fill' }, 'Guardar'));

    if (p) {
      if (p.fileName) {
        const open = el('button', { type: 'button', class: 'btn' }, 'Abrir nómina');
        open.addEventListener('click', async () => {
          const ok = await openFile(p).catch(() => false);
          msg.hidden = ok;
          if (!ok) msg.textContent = 'No se encontró el archivo en este dispositivo.';
        });
        row.append(open);
      }
      const del = el('button', { type: 'button', class: 'btn danger' }, 'Eliminar');
      let armed = false;
      del.addEventListener('click', async () => {
        if (!armed) { armed = true; del.textContent = 'Confirmar eliminación'; return; }
        pays = pays.filter((x) => x.id !== p.id);
        save();
        await delFile(p.id).catch(() => {});
        openId = null;
        redraw();
      });
      row.append(del);
    }
    form.append(msg, row);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const net = parseMoney(form.net.value);
      const gross = form.gross.value.trim() ? parseMoney(form.gross.value) : 0;
      const file = form.file.files[0];
      let err = '';
      if (!form.month.value) err = 'Indica el mes de la nómina.';
      else if (Number.isNaN(net)) err = 'El neto debe ser un importe válido, por ejemplo 1.850,00.';
      else if (Number.isNaN(gross)) err = 'El bruto debe ser un importe válido o quedar vacío.';
      else if (file && file.size > MAX_BYTES) err = 'El archivo supera los 10 MB.';
      else if (file && !(file.type === 'application/pdf' || file.type.startsWith('image/'))) err = 'El archivo debe ser un PDF o una imagen.';
      msg.hidden = !err;
      msg.textContent = err;
      if (err) return;

      const rec = p ?? { id: uid() };
      rec.month = form.month.value; rec.net = net; rec.gross = gross;
      try {
        if (file) {
          await putFile(rec.id, file);
          rec.fileName = file.name; rec.fileType = file.type;
          navigator.storage?.persist?.();
        }
      } catch {
        msg.hidden = false;
        msg.textContent = 'No se pudo guardar el archivo en este navegador.';
        return;
      }
      if (!p) pays.push(rec);
      if (!save()) {
        msg.hidden = false;
        msg.textContent = 'No se pueden guardar los datos en este navegador.';
        return;
      }
      adding = false;
      openId = null;
      redraw();
    });
    return form;
  }
}

export function togglePayForm() { adding = !adding; }
