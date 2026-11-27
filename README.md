# Download Deck: Download Manager Panel

A Firefox extension that shows your active and recent downloads in a toolbar panel or a sidebar. It never injects anything into web pages, so it cannot interfere with page layout or password-manager autofill.

Features: progress, speed and ETA; pause, resume, cancel; open and show in folder; retry failed downloads; remove or clear finished items; filter by type (images, video, audio, documents, archives); search; toolbar badge with the number of active downloads.

Permissions: `downloads`, `downloads.open`, `storage`. No host permissions.

## Privacy
Download Deck makes no network requests, has no analytics or tracking, and collects no data. Everything is read from Firefox's own downloads list on your device.

Status: unit-tested logic (`npm test`), lints clean with web-ext; not yet tested in a live browser.

MIT licensed. (c) 2026 Strahm Digital.
