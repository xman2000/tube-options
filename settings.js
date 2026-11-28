"use strict";

const $ = (id) => document.getElementById(id);
const PER_ROW = [0, 3, 4, 5, 6, 7, 8]; // 0 = YouTube's own layout
const DEFAULTS = {
  videosPerRow: 0,
  hide: Object.fromEntries(SHELF_KINDS.map((k) => [k.id, !!k.def])),
};
let state = { videosPerRow: 0, hide: { ...DEFAULTS.hide } };

function save() {
  browser.storage.local.set({ videosPerRow: state.videosPerRow, hide: state.hide });
}

// ---------- Videos per row ----------
function renderPerRow() {
  $("choices").replaceChildren(
    ...PER_ROW.map((n) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = n ? String(n) : "Default";
      if (!n) b.title = "YouTube's own layout";
      b.setAttribute("aria-pressed", String(n === state.videosPerRow));
      b.addEventListener("click", () => {
        state.videosPerRow = n;
        save();
        renderPerRow();
      });
      return b;
    })
  );
}

// ---------- Hide shelves drawer ----------
function renderCount() {
  const n = SHELF_KINDS.filter((k) => state.hide[k.id]).length;
  $("count").textContent = `${n} of ${SHELF_KINDS.length} hidden`;
}

function renderShelves() {
  $("shelves").replaceChildren(
    ...SHELF_KINDS.map((kind) => {
      const li = document.createElement("li");
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = !!state.hide[kind.id];
      box.addEventListener("change", () => {
        state.hide[kind.id] = box.checked;
        save();
        renderCount();
      });
      const text = document.createElement("span");
      const name = document.createElement("span");
      name.textContent = kind.label;
      const where = document.createElement("span");
      where.className = "where";
      where.textContent = kind.where;
      text.append(name, where);
      label.append(box, text);
      li.append(label);
      return li;
    })
  );
  renderCount();
}

function setAll(value) {
  for (const k of SHELF_KINDS) state.hide[k.id] = value;
  save();
  renderShelves();
}
$("all").addEventListener("click", () => setAll(true));
$("none").addEventListener("click", () => setAll(false));

// Remember whether the drawer was left open (per viewer convenience only).
$("drawer").addEventListener("toggle", () => {
  try { localStorage.setItem("drawerOpen", $("drawer").open ? "1" : ""); } catch (_) {}
});
try { $("drawer").open = localStorage.getItem("drawerOpen") === "1"; } catch (_) {}

// ---------- Load ----------
browser.storage.local.get(DEFAULTS).then((values) => {
  state = {
    videosPerRow: Number(values.videosPerRow) || 0,
    hide: { ...DEFAULTS.hide, ...(values.hide || {}) },
  };
  renderPerRow();
  renderShelves();
});
