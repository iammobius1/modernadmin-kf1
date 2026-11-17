/* SPDX-License-Identifier: GPL-3.0-only */
((factory) => {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else window.ModernAdmin.sectionOrganization = api;
})(() => {
  "use strict";
  const FORMAT = "modernadmin-section-layout", MAX_BYTES = 262144;
  const empty = () => ({ format: FORMAT, version: 1, folders: [], sections: [] });
  function validate(raw) {
    const fail = () => { throw new Error("Invalid layout file. Choose a ModernAdmin section layout export."); };
    const text = (s, max, blank = false) => typeof s === "string" && s.length <= max && (blank || s.trim().length > 0) && !/[\x00-\x1f]/.test(s);
    if (!raw || raw.format !== FORMAT || raw.version !== 1 || !Array.isArray(raw.folders) || !Array.isArray(raw.sections) || raw.folders.length > 50 || raw.sections.length > 500) fail();
    const ids = new Set(), sectionIds = new Set();
    const folders = raw.folders.map(f => {
      if (!f || !text(f.id, 80) || !/^f-[a-zA-Z0-9-]+$/.test(f.id) || ids.has(f.id) || !text(f.name, 80) || typeof f.collapsed !== "boolean") fail();
      ids.add(f.id); return { id: f.id, name: f.name.trim(), collapsed: f.collapsed };
    });
    const sections = raw.sections.map(s => {
      if (!s || !text(s.id, 2048) || sectionIds.has(s.id) || !text(s.alias, 120, true) || typeof s.folder !== "string" || (s.folder !== "" && !ids.has(s.folder))) fail();
      sectionIds.add(s.id); return { id: s.id, alias: s.alias.trim(), folder: s.folder };
    });
    return { format: FORMAT, version: 1, folders, sections };
  }
  function identity(href, base) {
    const url = new URL(href.replace(/^#/, ""), base);
    const origin = new URL(base);
    if (url.origin !== origin.origin || !url.pathname.startsWith(origin.pathname) || url.username || url.password) throw new Error("Unsupported section address.");
    // Keep stable handler identity, never passwords, transient fields or aliases.
    return JSON.stringify([url.pathname.slice(origin.pathname.length), ...["Page", "GameType", "Filter"].map(k => url.searchParams.get(k) || "")]);
  }
  function reconcile(layout, ids) {
    const result = validate(layout), known = new Set(result.sections.map(s => s.id));
    for (const id of ids) if (!known.has(id)) { result.sections.push({ id, alias: "", folder: "" }); known.add(id); }
    if (result.sections.length > 500) throw new Error("This layout exceeds 500 sections. Reset or import a smaller layout.");
    return result;
  }
  const memory = new Map();
  function enhance(container, route) {
    const M = window.ModernAdmin, { el } = M.panels;
    const nav = container.querySelector(".section-tabs, .inline-links");
    if (!nav) return;
    const items = new Map();
    for (const link of nav.querySelectorAll("a[href]")) {
      try {
        const id = identity(link.getAttribute("href"), M.base.href);
        if (!items.has(id)) items.set(id, { link, label: link.textContent.trim() });
      } catch { /* Keep only supported, reconstructed links. */ }
    }
    if (!items.size) return;
    const game = new URL(route, M.base).searchParams.get("GameType") || container.querySelector('[name="GameType"]')?.value || container.querySelector('[name="GameTypeSelect"]')?.value || "";
    const key = "modernadmin:section-layout:v1:" + M.base.pathname + ":" + game.toLowerCase();
    let layout = empty(), editing = false, storageOK = true, message = "", drag = null;
    if (memory.has(key)) ({ layout, storageOK } = memory.get(key));
    else {
      let stored;
      try { stored = localStorage.getItem(key); }
      catch { storageOK = false; }
      if (stored) {
        try { layout = validate(JSON.parse(stored)); }
        catch { message = "Saved layout is invalid. Showing the server's sections; organize or import to replace it."; }
      }
    }
    try { layout = reconcile(layout, items.keys()); }
    catch (error) {
      message = error.message;
      try { layout = reconcile(empty(), items.keys()); }
      catch { M.notice(message, true); return; }
    }
    const root = el("nav", "", "section-organizer"); root.setAttribute("aria-label", "Configuration sections"); nav.replaceWith(root);
    const status = el("p", "", "field-note organization-status"); status.setAttribute("role", "status");
    function feedback(text) {
      message = text;
      status.textContent = message + (storageOK ? "" : " Browser storage is unavailable; changes last only in this tab. Export to keep a copy.");
    }
    function persist(text = "Layout saved in this browser.") {
      try { localStorage.setItem(key, JSON.stringify(layout)); storageOK = true; }
      catch { storageOK = false; }
      memory.set(key, { layout, storageOK });
      feedback(text);
    }
    function button(label, hint, fn) {
      const b = el("button", label, "secondary"); b.type = "button"; b.title = hint; b.addEventListener("click", fn); return b;
    }
    function input(label, value, limit, fn, caption = label) {
      const wrap = el("label", "", "organization-input"), control = el("input");
      control.type = "text"; control.value = value; control.maxLength = limit; control.setAttribute("aria-label", label);
      control.addEventListener("change", () => fn(control.value.trim(), control)); wrap.append(el("span", caption), control); return wrap;
    }
    function focusButton(label) { [...root.querySelectorAll("button")].find(b => b.textContent === label)?.focus(); }
    function move(id, folder, before = null) {
      const entry = layout.sections.find(s => s.id === id);
      if (!entry || (folder && !layout.folders.some(f => f.id === folder)) || before === id) return;
      layout.sections = layout.sections.filter(s => s !== entry); entry.folder = folder;
      let index = before ? layout.sections.findIndex(s => s.id === before && s.folder === folder) : -1;
      if (index < 0) {
        const last = layout.sections.map((s, i) => s.folder === folder ? i : -1).filter(i => i >= 0).pop();
        index = last === undefined ? layout.sections.length : last + 1;
      }
      layout.sections.splice(index, 0, entry); persist(); render();
      root.querySelector(`[data-section-index="${layout.sections.indexOf(entry)}"] select`)?.focus();
    }
    function dropZone(node, folder, before = null) {
      node.addEventListener("dragover", e => { if (editing && drag) { e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = "move"; node.classList.add("organization-drop"); } });
      node.addEventListener("dragleave", () => node.classList.remove("organization-drop"));
      node.addEventListener("drop", e => {
        e.preventDefault(); e.stopPropagation(); node.classList.remove("organization-drop");
        if (editing && drag) { const id = drag; drag = null; move(id, folder, before); }
      });
    }
    function section(entry, siblings) {
      const item = items.get(entry.id), row = el("div", "", "organized-section");
      row.dataset.sectionIndex = layout.sections.indexOf(entry);
      item.link.textContent = entry.alias || item.label;
      item.link.dataset.originalLabel = item.label;
      item.link.removeAttribute("title"); item.link.removeAttribute("aria-description");
      row.append(item.link);
      if (!editing) return row;
      const handle = button("Drag", "Drag this section onto a folder or before another section. Folder and Up/Down controls also work with keyboard or touch.", () => feedback("Drag to move, or use the Folder and Up/Down controls."));
      handle.classList.add("organization-handle"); handle.draggable = true;
      handle.addEventListener("dragstart", e => { drag = entry.id; e.dataTransfer.setData("text/plain", entry.id); e.dataTransfer.effectAllowed = "move"; });
      handle.addEventListener("dragend", () => { drag = null; root.querySelectorAll(".organization-drop").forEach(n => n.classList.remove("organization-drop")); });
      row.prepend(handle); dropZone(row, entry.folder, entry.id);
      const fields = el("div", "", "organization-fields");
      fields.append(input("Display name for " + item.label, entry.alias, 120, (value) => {
        entry.alias = value; item.link.textContent = value || item.label;
        item.link.removeAttribute("title"); item.link.removeAttribute("aria-description"); persist();
      }, "Display name"));
      const select = el("select"); select.setAttribute("aria-label", "Folder for " + item.label); select.title = "Move this section into a folder. Changes browser navigation only.";
      for (const f of [{ id: "", name: "Ungrouped" }, ...layout.folders]) { const o = el("option", f.name); o.value = f.id; select.append(o); }
      select.value = entry.folder; select.addEventListener("change", () => move(entry.id, select.value));
      const folderField = el("label", "", "organization-input"); folderField.append(el("span", "Folder"), select);
      fields.append(folderField); row.append(fields);
      for (const delta of [-1, 1]) {
        const index = siblings.indexOf(entry), next = siblings[index + delta];
        const b = button(delta < 0 ? "Up" : "Down", "Move " + item.label + (delta < 0 ? " earlier" : " later") + " in this folder.", () => {
          if (delta < 0) move(entry.id, entry.folder, next.id);
          else move(next.id, entry.folder, entry.id);
        });
        b.setAttribute("aria-label", (delta < 0 ? "Move up " : "Move down ") + item.label); b.disabled = !next; row.append(b);
      }
      return row;
    }
    function render() {
      root.replaceChildren();
      const heading = el("div", "", "organization-heading"); heading.append(el("strong", "Configuration sections"));
      heading.append(button(editing ? "Done organizing" : "Organize sections", "Organize navigation in this browser only. Server configuration and permissions are unchanged.", () => {
        editing = !editing; render(); focusButton(editing ? "Done organizing" : "Organize sections");
      })); root.append(heading);
      if (editing) {
        root.append(el("p", "Create folders, then drag sections into them or use the Folder and Up/Down controls. Blank display names use the server's labels. Changes save automatically in this browser; section forms and Save buttons stay separate.", "field-note"));
        const tools = el("div", "", "organization-tools"), newName = input("New folder", "", 80, () => {});
        const create = () => {
          const control = newName.querySelector("input"), name = control.value.trim();
          if (!name) { feedback("Enter a folder name."); control.focus(); return; }
          if (layout.folders.length >= 50) { feedback("A layout can contain at most 50 folders."); return; }
          const id = "f-" + Date.now().toString(36) + "-" + [...crypto.getRandomValues(new Uint32Array(2))].map(n => n.toString(36)).join("-");
          layout.folders.push({ id, name, collapsed: false }); persist(); render(); root.querySelector('[aria-label="New folder"]')?.focus();
        };
        newName.querySelector("input").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); create(); } });
        tools.append(newName, button("Add folder", "Create a local navigation folder.", create));
        tools.append(button("Export layout", "Download folders, aliases and ordering as JSON. Includes no server settings or credentials.", () => {
          const blob = new Blob([JSON.stringify(layout, null, 2)], { type: "application/json" }), url = URL.createObjectURL(blob), a = el("a");
          a.href = url; a.download = "modernadmin-section-layout.json"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); feedback("Layout exported.");
        }));
        const file = el("input"); file.type = "file"; file.accept = ".json,application/json"; file.hidden = true;
        file.addEventListener("change", async () => {
          const selected = file.files[0]; if (!selected) return;
          try {
            if (selected.size > MAX_BYTES) throw new Error("Layout file is too large (maximum 256 KiB).");
            const imported = reconcile(validate(JSON.parse(await selected.text())), items.keys());
            if (!window.confirm("Replace this browser's section organization with the imported layout? Server settings will not change.")) return;
            layout = imported; persist("Layout imported. Only sections supplied by this server are shown."); render(); focusButton("Import layout");
          } catch (error) { feedback(error instanceof SyntaxError ? "Invalid JSON layout file." : error.message); }
          finally { file.value = ""; }
        });
        tools.append(button("Import layout", "Replace this browser's layout with a JSON export. Unknown sections are remembered but never turned into links.", () => file.click()), file);
        tools.append(button("Reset layout", "Remove folders, aliases, ordering and collapse preferences for this game type. Server settings are unchanged.", () => {
          if (!window.confirm("Reset this browser's section organization to the server's labels and order? Server settings will not change.")) return;
          layout = reconcile(empty(), items.keys()); persist("Layout reset to the server's labels and order."); render(); focusButton("Reset layout");
        })); root.append(tools);
      }
      for (const folder of [...layout.folders, { id: "", name: "Ungrouped" }]) {
        const siblings = layout.sections.filter(s => s.folder === folder.id && items.has(s.id));
        if (!editing && !siblings.length) continue;
        const box = el(folder.id ? "details" : "div", "", "organization-folder"); box.dataset.folder = folder.id;
        if (folder.id) {
          box.open = editing || !folder.collapsed;
          const summary = el("summary", folder.name + " (" + siblings.length + ")"); summary.title = "Expand or collapse this navigation folder."; box.append(summary);
          box.addEventListener("toggle", () => { if (!editing && box.isConnected && folder.collapsed === box.open) { folder.collapsed = !box.open; persist(); } });
          if (editing) {
            const tools = el("div", "", "organization-folder-tools");
            tools.append(input("Folder name: " + folder.name, folder.name, 80, (value, control) => {
              if (!value) { control.value = folder.name; feedback("Folder names cannot be blank."); return; }
              folder.name = value; persist(); render();
            }, "Folder name"));
            const index = layout.folders.indexOf(folder);
            for (const delta of [-1, 1]) {
              const b = button(delta < 0 ? "Move folder up" : "Move folder down", "Change folder order in this browser.", () => {
                const target = index + delta; [layout.folders[index], layout.folders[target]] = [layout.folders[target], layout.folders[index]]; persist(); render();
              }); b.disabled = index + delta < 0 || index + delta >= layout.folders.length; tools.append(b);
            }
            tools.append(button("Remove folder", "Remove this folder and move its sections to Ungrouped. No server settings are removed.", () => {
              layout.folders = layout.folders.filter(f => f !== folder); layout.sections.forEach(s => { if (s.folder === folder.id) s.folder = ""; }); persist(); render();
            })); box.append(tools);
          }
        } else if (editing || layout.folders.length) box.append(el("strong", "Ungrouped", "organization-ungrouped"));
        const list = el("div", "", "organization-links"); siblings.forEach(s => list.append(section(s, siblings)));
        if (!siblings.length) list.append(el("p", "Drop sections here or choose this folder from a section's Folder control.", "field-note"));
        box.append(list); if (editing) dropZone(box, folder.id); root.append(box);
      }
      root.classList.toggle("organizing", editing); root.append(status); feedback(message);
    }
    render();
  }
  return { validate, empty, identity, reconcile, enhance };
});
