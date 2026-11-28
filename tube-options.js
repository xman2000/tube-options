"use strict";

// Runs when a YouTube page loads, when YouTube navigates in place, and briefly after
// scrolling stops (to label shelves added by infinite scroll). Nothing runs in between,
// and there are no page-wide observers.

const DEFAULTS = {
  videosPerRow: 0,
  hide: Object.fromEntries(SHELF_KINDS.map((k) => [k.id, !!k.def])),
};
const settings = { videosPerRow: 0, hide: { ...DEFAULTS.hide } };
const root = document.documentElement;

// ---------- Shorts links and the Shorts filter chip ----------

// Open /shorts/VIDEO_ID pages in the normal player (/watch?v=VIDEO_ID).
function shortsToWatch() {
  if (!settings.hide.shorts) return;
  const m = location.pathname.match(/^\/shorts\/([\w-]{6,})/);
  if (m) location.replace("/watch?v=" + m[1]);
}

// The "Shorts" filter chip can only be recognised by its text.
function hideShortsChips() {
  if (!settings.hide.shorts) return;
  for (const chip of document.querySelectorAll("yt-chip-cloud-chip-renderer, chip-shape")) {
    if (chip.textContent.trim() === "Shorts") chip.style.setProperty("display", "none", "important");
  }
}

// ---------- Shelf labelling ----------

// Shelf containers on search results and inside the home/subscriptions video grid.
const SHELF_SELECTOR = [
  "ytd-search ytd-shelf-renderer",
  "ytd-search ytd-horizontal-card-list-renderer",
  "ytd-search grid-shelf-view-model",
  "ytd-search ytd-reel-shelf-renderer",
  "ytd-rich-grid-renderer ytd-rich-section-renderer",
].join(", ");

function shelfTitle(shelf) {
  const h = shelf.querySelector(
    "#title, #title-text, .yt-shelf-header-layout__title, [role='heading'], h2, h3"
  );
  return h ? h.textContent.trim().replace(/\s+/g, " ") : "";
}

function classify(shelf) {
  if (shelf.matches("ytd-horizontal-card-list-renderer")) return "relatedSearches";
  const title = shelfTitle(shelf);
  for (const kind of SHELF_KINDS) {
    if (kind.content && shelf.querySelector(kind.content)) return kind.id;
  }
  for (const kind of SHELF_KINDS) {
    if (kind.title && kind.title.test(title)) return kind.id;
  }
  return "other";
}

// Label shelves that don't have a label yet. YouTube sometimes reuses an element for
// new content, so the title is remembered and the shelf relabelled if it changes.
function labelShelves() {
  for (const shelf of document.querySelectorAll(SHELF_SELECTOR)) {
    const title = shelfTitle(shelf);
    if (shelf.dataset.nsKind && shelf.dataset.nsTitle === title) continue;
    shelf.dataset.nsKind = classify(shelf);
    shelf.dataset.nsTitle = title;
  }
}

// ---------- Applying settings ----------

const optionalStyle = document.createElement("style");

function applySettings() {
  // Shorts on/off and which other shelves to hide (used by tube-options.css).
  root.toggleAttribute("data-ns-show-shorts", !settings.hide.shorts);
  root.dataset.nsHide = Object.keys(settings.hide).filter((id) => settings.hide[id]).join(" ");

  // Videos per row on grid pages (home, subscriptions, channel videos).
  // YouTube sets the count as a CSS variable; an !important override replaces it. 0 = YouTube's layout.
  const n = Number(settings.videosPerRow) || 0;
  optionalStyle.textContent = n
    ? `ytd-rich-grid-renderer {
        --ytd-rich-grid-items-per-row: ${n} !important;
        --ytd-rich-grid-posts-per-row: ${n} !important;
        --ytd-rich-grid-item-min-width: 0px !important;
      }`
    : "";
  if (!optionalStyle.isConnected) root.append(optionalStyle);
}

function loadSettings(values) {
  settings.videosPerRow = values.videosPerRow;
  settings.hide = { ...DEFAULTS.hide, ...(values.hide || {}) };
  applySettings();
}

browser.storage.local.get(DEFAULTS).then(loadSettings);
browser.storage.onChanged.addListener(() => browser.storage.local.get(DEFAULTS).then(loadSettings));

// ---------- When to run ----------

let timers = [];
function afterChange(delays) {
  timers.forEach(clearTimeout);
  timers = delays.map((ms) =>
    setTimeout(() => {
      labelShelves();
      hideShortsChips();
    }, ms)
  );
}

function onNavigate() {
  shortsToWatch();
  afterChange([0, 300, 1000, 2500]);
}

// Infinite scroll adds more results; label them once scrolling settles.
let scrollTimer = 0;
window.addEventListener(
  "scroll",
  () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => afterChange([0, 800]), 250);
  },
  { passive: true }
);

applySettings();
shortsToWatch();
document.addEventListener("DOMContentLoaded", onNavigate);
document.addEventListener("yt-navigate-start", shortsToWatch);
document.addEventListener("yt-navigate-finish", onNavigate);
window.addEventListener("popstate", shortsToWatch);
