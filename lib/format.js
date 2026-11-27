(function (root) {
  'use strict';
  var TYPES = {
    images: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif', 'bmp', 'ico'],
    video: ['mp4', 'mkv', 'webm', 'mov', 'avi', 'm4v'],
    audio: ['mp3', 'wav', 'flac', 'ogg', 'm4a', 'aac', 'opus'],
    documents: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'odt', 'epub'],
    archives: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'dmg', 'iso', 'pkg', 'exe', 'msi', 'deb']
  };
  function formatBytes(n) {
    if (!isFinite(n) || n < 0) return '?';
    var u = ['B', 'KB', 'MB', 'GB', 'TB'], i = 0;
    while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
    return (i === 0 || n >= 100 ? Math.round(n) : n.toFixed(1)) + ' ' + u[i];
  }
  function formatSpeed(bps) {
    return (!isFinite(bps) || bps <= 0) ? '' : formatBytes(bps) + '/s';
  }
  function formatEta(sec) {
    if (!isFinite(sec) || sec < 0) return '';
    sec = Math.round(sec);
    if (sec < 60) return sec + 's';
    if (sec < 3600) return Math.floor(sec / 60) + 'm ' + (sec % 60) + 's';
    return Math.floor(sec / 3600) + 'h ' + Math.floor((sec % 3600) / 60) + 'm';
  }
  function baseName(path) {
    return String(path || '').split(/[\\/]/).pop() || '';
  }
  function extOf(name) {
    var m = /\.([A-Za-z0-9]+)$/.exec(name || '');
    return m ? m[1].toLowerCase() : '';
  }
  function typeOf(name) {
    var e = extOf(name);
    for (var k in TYPES) if (TYPES[k].indexOf(e) !== -1) return k;
    return 'other';
  }
  function statusOf(d) {
    if (d.state === 'in_progress') return d.paused ? 'paused' : 'active';
    if (d.state === 'complete') return 'complete';
    if (d.error === 'USER_CANCELED') return 'canceled';
    return 'failed';
  }
  function isActive(d) { var s = statusOf(d); return s === 'active' || s === 'paused'; }
  function filterItems(items, type, query) {
    var q = (query || '').toLowerCase();
    return items.filter(function (d) {
      var name = baseName(d.filename) || d.url || '';
      if (type && type !== 'all' && typeOf(name) !== type) return false;
      return !q || name.toLowerCase().indexOf(q) !== -1;
    });
  }
  // Active first, then newest first.
  function sortItems(items) {
    return items.slice().sort(function (a, b) {
      var aa = isActive(a) ? 1 : 0, bb = isActive(b) ? 1 : 0;
      if (aa !== bb) return bb - aa;
      return String(b.startTime || '').localeCompare(String(a.startTime || ''));
    });
  }
  function progress(d) {
    if (!d.totalBytes || d.totalBytes <= 0) return -1;
    return Math.max(0, Math.min(1, d.bytesReceived / d.totalBytes));
  }
  // speed from two samples {bytes, t(ms)}
  function speed(prev, now) {
    if (!prev) return 0;
    var dt = (now.t - prev.t) / 1000;
    if (dt <= 0) return 0;
    return Math.max(0, (now.bytes - prev.bytes) / dt);
  }
  function eta(d, bps) {
    if (!bps || !d.totalBytes || d.totalBytes <= 0) return -1;
    return Math.max(0, (d.totalBytes - d.bytesReceived) / bps);
  }
  var api = { formatBytes: formatBytes, formatSpeed: formatSpeed, formatEta: formatEta, baseName: baseName,
    extOf: extOf, typeOf: typeOf, statusOf: statusOf, isActive: isActive, filterItems: filterItems,
    sortItems: sortItems, progress: progress, speed: speed, eta: eta, TYPES: TYPES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DD = api;
})(typeof self !== 'undefined' ? self : this);
