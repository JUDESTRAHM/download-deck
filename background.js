'use strict';
// Download Deck background: keeps the toolbar badge in sync with active downloads.
// No network access, no page injection, no data leaves the browser.
const PRO_ENABLED = false; // reserved for a future optional tier; no effect in 1.0.0

async function updateBadge() {
  try {
    const active = await browser.downloads.search({ state: 'in_progress' });
    const n = active.length;
    await browser.action.setBadgeText({ text: n ? String(n) : '' });
    await browser.action.setBadgeBackgroundColor({ color: '#2563eb' });
  } catch (e) { /* ignore */ }
}
browser.downloads.onCreated.addListener(updateBadge);
browser.downloads.onChanged.addListener(updateBadge);
browser.downloads.onErased.addListener(updateBadge);
browser.runtime.onStartup.addListener(updateBadge);
browser.runtime.onInstalled.addListener(updateBadge);
updateBadge();
