'use strict';
const params = new URLSearchParams(location.search);
if (params.get('mode') === 'sidebar') document.body.classList.add('sidebar');
const $ = (id) => document.getElementById(id);
const FILTERS = ['all', 'images', 'video', 'audio', 'documents', 'archives', 'other'];
let items = [], type = 'all', query = '';
const samples = new Map(); // id -> {bytes,t}
const speeds = new Map();  // id -> smoothed bytes/sec

function btn(label, fn, title) {
  const b = document.createElement('button');
  b.textContent = label; if (title) b.title = title;
  b.addEventListener('click', async (e) => { e.preventDefault(); try { await fn(); } catch (err) { /* file gone etc. */ } refresh(); });
  return b;
}

function render() {
  const list = $('list');
  list.textContent = '';
  const shown = DD.sortItems(DD.filterItems(items, type, query));
  $('count').textContent = shown.length + ' of ' + items.length + ' downloads';
  if (!shown.length) {
    const e = document.createElement('div'); e.className = 'empty'; e.textContent = 'No downloads to show.';
    list.appendChild(e); return;
  }
  for (const d of shown) {
    const st = DD.statusOf(d), name = DD.baseName(d.filename) || d.url;
    const row = document.createElement('div'); row.className = 'item ' + st;
    const n = document.createElement('div'); n.className = 'name'; n.textContent = name; n.title = d.url;
    const meta = document.createElement('div'); meta.className = 'meta';
    const p = DD.progress(d), bps = speeds.get(d.id) || 0;
    if (st === 'active') {
      const eta = DD.eta(d, bps);
      meta.textContent = [DD.formatBytes(d.bytesReceived) + (d.totalBytes > 0 ? ' of ' + DD.formatBytes(d.totalBytes) : ''),
        DD.formatSpeed(bps), eta >= 0 ? DD.formatEta(eta) + ' left' : ''].filter(Boolean).join(' · ');
    } else if (st === 'paused') meta.textContent = 'Paused at ' + DD.formatBytes(d.bytesReceived);
    else if (st === 'complete') { const b = document.createElement('b'); b.textContent = 'Done'; meta.append(b, ' · ' + DD.formatBytes(d.fileSize >= 0 ? d.fileSize : d.totalBytes)); }
    else meta.textContent = st === 'canceled' ? 'Canceled' : 'Failed' + (d.error ? ': ' + d.error.toLowerCase().replace(/_/g, ' ') : '');
    row.append(n, meta);
    if (st === 'active' || st === 'paused') {
      const bar = document.createElement('div'); bar.className = 'bar' + (p < 0 ? ' indet' : '');
      const i = document.createElement('i'); if (p >= 0) i.style.width = Math.round(p * 100) + '%';
      bar.appendChild(i); row.appendChild(bar);
    }
    const act = document.createElement('div'); act.className = 'act';
    if (st === 'active') act.append(btn('Pause', () => browser.downloads.pause(d.id)), btn('Cancel', () => browser.downloads.cancel(d.id)));
    if (st === 'paused') act.append(btn('Resume', () => browser.downloads.resume(d.id)), btn('Cancel', () => browser.downloads.cancel(d.id)));
    if (st === 'complete' && d.exists !== false) act.append(btn('Open', () => browser.downloads.open(d.id)), btn('Show in folder', () => browser.downloads.show(d.id)));
    if (st === 'failed' || st === 'canceled') act.append(btn('Retry', () => browser.downloads.download({ url: d.url })));
    if (!(st === 'active' || st === 'paused')) act.append(btn('Remove', () => browser.downloads.erase({ id: d.id }), 'Remove from list (keeps the file)'));
    row.appendChild(act); list.appendChild(row);
  }
}

function sample() {
  const now = Date.now();
  for (const d of items) {
    if (DD.statusOf(d) !== 'active') { samples.delete(d.id); speeds.delete(d.id); continue; }
    const cur = { bytes: d.bytesReceived, t: now }, inst = DD.speed(samples.get(d.id), cur);
    const old = speeds.get(d.id);
    speeds.set(d.id, old ? old * 0.6 + inst * 0.4 : inst);
    samples.set(d.id, cur);
  }
}

async function refresh() {
  items = await browser.downloads.search({ orderBy: ['-startTime'], limit: 200 });
  sample(); render();
}

function buildFilters() {
  const nav = $('filters');
  for (const f of FILTERS) {
    const b = document.createElement('button'); b.textContent = f[0].toUpperCase() + f.slice(1);
    b.setAttribute('aria-pressed', f === type);
    b.addEventListener('click', () => { type = f; for (const x of nav.children) x.setAttribute('aria-pressed', x === b); render(); });
    nav.appendChild(b);
  }
}

$('q').addEventListener('input', (e) => { query = e.target.value; render(); });
$('clear').addEventListener('click', async () => {
  for (const d of items) if (!DD.isActive(d)) await browser.downloads.erase({ id: d.id });
  refresh();
});
const side = $('side');
if (params.get('mode') === 'sidebar') side.remove();
else side.addEventListener('click', (e) => { e.preventDefault(); browser.sidebarAction.open().then(() => window.close()).catch(() => {}); });

buildFilters();
refresh();
browser.downloads.onCreated.addListener(refresh);
browser.downloads.onErased.addListener(refresh);
browser.downloads.onChanged.addListener(() => { if (!document.hidden) refresh(); });
setInterval(() => { if (items.some(DD.isActive)) refresh(); }, 1000);
