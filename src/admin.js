/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  "use strict";
  const M = window.ModernAdmin, { $, request, action, notice, state, base } = M;
  const routes = new Set([
    "currentframe", "current_menu", "current_game", "current_players", "current_console", "current_console_log", "current_console_send", "current_mutators", "current_bots", "current_restart",
    "defaultsframe", "defaults_menu", "defaults_maps", "defaults_rules", "defaults_ippolicy", "defaults_restart", "defaults_votinggameconfig", "server_restart",
    "adminsframe", "admins_menu", "admins_home", "admins_account", "users_add", "users_browse", "users_edit", "users_groups", "users_mgroups", "groups_add", "groups_browse", "groups_edit"
  ]);
  let view = "overview", dirty = false, currentRoute = "", serial = 0, navigationToken = 0, timer;
  const key = "modernadmin:v2:" + base.pathname;
  const days = 7 * 24 * 3600 * 1000;
  let prefs = { interval: 0, history: false }, samples = [], storageAvailable = true, failures = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved && [0, 5, 15, 30, 60].includes(saved.interval)) prefs.interval = saved.interval;
    prefs.history = saved?.history === true;
    samples = Array.isArray(saved?.samples) ? saved.samples.filter(s => Number.isFinite(s.time) && s.time > Date.now() - days && s.time <= Date.now() && typeof s.map === "string" && s.map.length < 256 && (s.players === null || Number.isInteger(s.players) && s.players >= 0 && s.players <= 1000)).slice(-300) : [];
  } catch { storageAvailable = false; }
  function persist() {
    try { localStorage.setItem(key, JSON.stringify({ ...prefs, samples })); storageAvailable = true; }
    catch { storageAvailable = false; }
  }
  function renderHistory() {
    $("history-storage").textContent = `${samples.length}/300 samples, kept for up to 7 days. ${storageAvailable ? "Stored only for this browser origin and WebAdmin path." : "Storage unavailable; history is in memory for this tab only."}`;
    $("history-rows").replaceChildren(...samples.slice().reverse().map(sample => {
      const tr = document.createElement("tr");
      for (const text of [new Date(sample.time).toLocaleString(), sample.map, sample.players ?? "Unknown"]) {
        const td = document.createElement("td"); td.textContent = text; tr.append(td);
      }
      return tr;
    }));
    const bars = samples.slice(-60).map(s => {
      const bar = document.createElement("span");
      bar.style.height = `${Math.max(2, Math.min(100, ((s.players || 0) / Math.max(6, ...samples.map(x => x.players || 0))) * 100))}%`;
      bar.title = `${new Date(s.time).toLocaleTimeString()}: ${s.players ?? "unknown"} players`;
      return bar;
    });
    $("history-chart").replaceChildren(...bars);
  }
  document.addEventListener("modernadmin:sample", e => {
    if (!prefs.history) return;
    samples = samples.filter(s => s.time > Date.now() - days);
    samples.push({ time: Date.now(), map: e.detail.map.slice(0, 255), players: e.detail.players });
    samples = samples.slice(-300); persist(); renderHistory();
  });
  $("auto-refresh").value = String(prefs.interval);
  $("remember-history").checked = prefs.history;
  $("auto-refresh").addEventListener("change", () => { prefs.interval = Number($("auto-refresh").value); persist(); schedule(); });
  $("remember-history").addEventListener("change", () => { prefs.history = $("remember-history").checked; persist(); renderHistory(); });
  $("clear-history").addEventListener("click", () => { samples = []; persist(); renderHistory(); });

  function routeURL(value, relativeTo = base) {
    const url = new URL(value, relativeTo);
    const route = url.pathname.slice(base.pathname.length);
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname) || !routes.has(route) || url.username || url.password) throw new Error("Blocked unsupported or external administration route.");
    return url;
  }
  function routeString(url) { return url.pathname.slice(base.pathname.length) + url.search; }
  function isMutation(url) {
    if (/(?:^|_)(restart|reset)$/.test(url.pathname)) return true;
    if (/restart|reset/i.test(url.searchParams.get("Page") || "")) return true;
    // Stock browse links sometimes DELETE through GET. Never prefetch or follow them silently.
    return [...url.searchParams.keys()].some(k => /^(delete|save|update|new|addnew|mod|submit|kick|ban|setmutes|SwitchMap|SwitchGameType)$/i.test(k));
  }
  function dirtyState(value) { dirty = value; $("edit-state").hidden = !value; }
  function switchView(next) {
    view = next;
    $("overview-content").hidden = next !== "overview";
    $("game-section").hidden = next !== "current_game";
    $("appearance-section").hidden = next !== "appearance";
    $("admin-section").hidden = ["overview", "current_game", "console", "history", "appearance"].includes(next);
    $("console-section").hidden = next !== "console";
    $("history-section").hidden = next !== "history";
    const category = next.startsWith("defaults") ? "defaultsframe" : /^(admins|users|groups)/.test(next) ? "adminsframe" : next;
    for (const link of document.querySelectorAll("[data-view]")) link.classList.toggle("active", link.dataset.view === category);
    const headings = {
      overview: ["Overview", "Current map, connected players and the latest scoreboard."],
      current_game: ["Game & map", "Stage the game type, map and optional zed appearance, then load the next session once."],
      current_players: ["Players", "Inspect connected players, apply moderation actions and set the minimum player count."],
      current_bots: ["Bots", "Add or remove bots by quantity, or manage individual bot selections."],
      current_mutators: ["Mutators", "Stage independent selections and exclusive groups for the next session."],
      defaultsframe: ["Configuration & maps", "Manage map rotations, gameplay settings, access policies and voting configurations."],
      adminsframe: ["Administrators", "Manage accounts, group memberships and privileges supported by this server."],
      console: ["Console & chat", "Read server output, send announcements and compose commands with suggestions."],
      history: ["Local history", "Browse match observations, player timelines and scoreboard snapshots stored on this browser."],
      appearance: ["Appearance", "Choose a theme or customize colors with checked text and control contrast."]
    };
    const [title, description] = headings[category] || ["Administration", "Review the server response and available actions."];
    $("page-title").textContent = title; $("page-description").textContent = description;
    notice("");
    if (next === "history") { renderHistory(); M.history?.render(); }
  }

  // Reconstruct only inert, known HTML and standard form controls. Original scripts/styles,
  // event handlers, URL-bearing media and DOM IDs never enter the active document.
  function renderDocument(doc, destination, fromRoute) {
    const bodyText = doc.body.textContent.replace(/\s+/g, " ").trim();
    if (!doc.forms.length && /Page not found!|Access Denied|Insufficient privileges/i.test(bodyText)) {
      const unavailable = /Page not found!/i.test(bodyText);
      const box = M.panels.el("div", "", "empty-state");
      box.append(M.panels.el("h2", unavailable ? "Feature unavailable" : "Access denied"));
      box.append(M.panels.el("p", unavailable && /^(admins|users|groups)/.test(fromRoute) ? "This server uses basic administrator access. Advanced account and group management is not enabled in its stock WebAdmin configuration." : unavailable ? "This route is not exposed by the server's WebAdmin handler." : "Your administrator account does not have permission for this operation."));
      destination.replaceChildren(box); return;
    }
    const permitted = new Set("a p div span table thead tbody tfoot tr th td form input button select option optgroup textarea label fieldset legend ul ol li br hr strong b em i small h1 h2 h3 h4 pre code font center nobr dl dt dd".split(" "));
    const forbidden = new Set("script style iframe frame frameset object embed link meta base svg math img video audio source template".split(" "));
    const attrs = new Set("name value type checked selected disabled readonly multiple required size maxlength minlength min max step rows cols colspan rowspan title autocomplete".split(" "));
    const forms = new Map(Array.from(doc.forms, f => [f, `ma-form-${++serial}`]));
    const from = routeURL(fromRoute);
    function copy(node) {
      if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent);
      if (node.nodeType !== Node.ELEMENT_NODE || forbidden.has(node.localName)) return document.createDocumentFragment();
      const tag = node.localName;
      const out = permitted.has(tag) ? document.createElement(tag === "font" || tag === "center" || tag === "nobr" ? "span" : tag) : document.createDocumentFragment();
      if (out.nodeType === Node.ELEMENT_NODE) {
        for (const attr of node.attributes) if (attrs.has(attr.name)) out.setAttribute(attr.name, attr.value);
        if (tag === "form") {
          out.id = forms.get(node); out.method = "post";
          try { out.dataset.route = routeString(routeURL(node.getAttribute("action") || from, from)); }
          catch { out.dataset.invalid = "true"; }
          out.addEventListener("submit", submitForm);
          out.addEventListener("input", () => dirtyState(true));
          out.addEventListener("change", () => dirtyState(true));
          out.addEventListener("reset", () => setTimeout(() => dirtyState(false), 0));
        }
        if (["input", "button", "select", "textarea"].includes(tag)) {
          let owner = node.form;
          // Stock voting / IP-policy markup puts <form> directly inside <tr>.
          // Chromium's detached parser loses those control associations; Firefox does not.
          if (!owner) {
            const row = node.closest("tr");
            const rowForms = row ? [...row.querySelectorAll("form")].filter(f => f.closest("tr") === row) : [];
            if (rowForms.length === 1) owner = rowForms[0];
          }
          if (forms.has(owner)) out.setAttribute("form", forms.get(owner));
          if (tag === "input" && !["text", "password", "hidden", "checkbox", "radio", "submit", "reset", "button", "number", "email"].includes(out.type)) out.type = "text";
          if (tag === "input" && /password|passwd|rconpw|secret|token/i.test(out.name)) out.type = "password";
          out.autocomplete = "off";
          M.panels.describe(node, out);
          const nearby = node.closest("td")?.previousElementSibling?.textContent.trim();
          out.setAttribute("aria-label", nearby || out.name || node.textContent.trim() || "Control");
          if (tag !== "button") {
            out.addEventListener("input", () => dirtyState(true));
            out.addEventListener("change", () => dirtyState(true));
          }
        }
        if (tag === "a") {
          const href = node.getAttribute("href") || "";
          if (href.startsWith("#")) { out.href = "#"; out.addEventListener("click", e => e.preventDefault()); }
          else {
            try {
              const target = routeURL(href, from);
              out.href = "#" + routeString(target);
              out.addEventListener("click", e => { e.preventDefault(); navigate(routeString(target)); });
            } catch { out.removeAttribute("href"); }
          }
        }
      }
      for (const child of node.childNodes) out.append(copy(child));
      return out;
    }
    const result = document.createDocumentFragment();
    for (const child of doc.body.childNodes) result.append(copy(child));
    destination.replaceChildren(result);
    M.panels.normalize(destination, fromRoute, destination.id === "section-menu");
    if (destination.id === "section-menu" && fromRoute.split("?")[0] === "defaults_menu") M.sectionOrganization.enhance(destination, fromRoute);
  }

  async function submitForm(event) {
    event.preventDefault();
    const form = event.currentTarget, submitter = event.submitter;
    if (state.busy && state.background) await new Promise(resolve=>document.addEventListener("modernadmin:idle",resolve,{once:true}));
    if (state.busy) return;
    if (form.dataset.invalid) { notice("Unsupported form target; nothing sent.", true); return; }
    if (M.rotation?.stage(form, submitter)) return;
    const body = new URLSearchParams();
    for (const [name, value] of new FormData(form)) if (typeof value === "string") body.append(name, value);
    if (submitter?.name) body.append(submitter.name, submitter.value);
    if(form.dataset.route.split('?')[0]==='current_players') {
      if(submitter?.name==='SetMinPlayers'){for(const key of [...body.keys()])if(/^(Kick|Ban|Session)\d+$|^(kick|ban|kickban)$/i.test(key))body.delete(key);}
      else {body.delete('MinPlayers');body.delete('SetMinPlayers');}
    }
    const readAction = /^(View|Refresh|GameTypeSet|Search|Filter|Sort|Edit)$/i.test(submitter?.name || "");
    if (!readAction && !window.confirm(`Apply this ${submitter?.value || "administration"} action? Changes use the game's existing rules and permissions.`)) return;
    const route = form.dataset.route;
    await action(async () => {
      const doc = await (M.rotation?.hasDraft(form) ? M.rotation.apply(form, body) : request(route, body));
      dirtyState(false);
      await displayResponse(doc, route);
      notice("Request processed. Review the server response below; HTTP success alone does not confirm a setting changed.");
    });
  }

  async function displayResponse(doc, route, depth = 0) {
    if (depth > 3) throw new Error("Unexpected recursive WebAdmin frames.");
    const frames = [...doc.querySelectorAll("frame[src]")];
    if (frames.length) {
      const index = frames.find(f => f.name === "index");
      const main = frames.find(f => f.name === "main") || frames.find(f => f.getAttribute("src").includes("current_console_log"));
      if (!main) throw new Error("Unsupported response frame layout.");
      if (index) {
        const target = routeURL(index.getAttribute("src"), routeURL(route));
        if (isMutation(target)) throw new Error("Unexpected changing action in a navigation menu.");
        renderDocument(await request(routeString(target)), $("section-menu"), routeString(target));
      }
      const target = routeURL(main.getAttribute("src"), routeURL(route));
      if (isMutation(target) && !window.confirm("Restart/change the current level? All connected players will be affected.")) return;
      const targetRoute = routeString(target);
      await displayResponse(await request(targetRoute, isMutation(target) ? new URLSearchParams() : undefined), targetRoute, depth + 1);
      return;
    }
    currentRoute = route;
    renderDocument(doc, $("section-content"), route);
    for(const link of $("section-menu").querySelectorAll("a")) {
      const target = new URL(link.getAttribute("href").slice(1),base), current = new URL(route,base);
      const selected = (target.searchParams.get("Page") || target.pathname.split("/").pop()) === current.pathname.split("/").pop() && (target.searchParams.get("Filter") || "") === (current.searchParams.get("Filter") || "");
      if(selected) link.setAttribute("aria-current","page"); else link.removeAttribute("aria-current");
    }
  }

  async function navigate(next) {
    const token=++navigationToken;
    if (state.busy) await new Promise(resolve=>document.addEventListener("modernadmin:idle",resolve,{once:true}));
    if(token!==navigationToken)return;
    if (dirty && !window.confirm("Discard unsaved form edits?")) return;
    if (["overview", "history", "appearance", "current_game"].includes(next)) { dirtyState(false); switchView(next); return; }
    if (next === "console") {
      dirtyState(false); switchView(next); await action(refreshConsole); return;
    }
    let url;
    try { url = routeURL(next); } catch (error) { notice(error.message, true); return; }
    const mutation = isMutation(url);
    if (mutation && !window.confirm("Apply this action? Deletions and level restarts can affect other users and the current match.")) return;
    await action(async () => {
      const parameters = mutation ? new URLSearchParams(url.searchParams) : undefined;
      if (mutation) url.search = "";
      const route = routeString(url);
      const doc = await request(route, parameters);
      dirtyState(false); switchView(next.split("?")[0]);
      $("section-title").textContent = next.startsWith("defaults") ? "Configuration & maps" : /^(admins|users|groups)/.test(next) ? "Administrators & groups" : next.replace(/^current_/, "").replaceAll("_", " ");
      $("section-menu").replaceChildren();
      await displayResponse(doc, route);
      notice("");
    });
  }

  async function refreshConsole() {
    M.consoleUI?.syncMode();
    // Display only the log body text, never executable HTML; keep it out of storage.
    const text = await M.consoleText();
    const output = $("console-output");
    const bottom = output.scrollHeight - output.scrollTop - output.clientHeight < 40;
    M.consoleUI.setOutput(text.trim());
    if (bottom) output.scrollTop = output.scrollHeight;
  }
  async function refreshCurrent() {
    if(view==='current_players'&&dirty&&!window.confirm('Discard unsaved player selections and refresh the player list?'))return;
    await M.refresh();
    if(view==='current_players'){dirtyState(false);await displayResponse(await request('current_players'),'current_players');}
    else if(view==='console')await refreshConsole();
  }
  $("console-refresh").addEventListener("click", () => action(refreshConsole));
  $("console-form").addEventListener("submit", async e => {
    e.preventDefault();
    if (state.busy && state.background) await new Promise(resolve=>document.addEventListener("modernadmin:idle",resolve,{once:true}));
    const text = $("console-input").value.trim();
    if (!text || state.busy) return;
    const isChat = $("console-mode").value === "chat";
    const commandCategory = $("command-category").value;
    action(async () => {
      await M.command(isChat ? `say ${text}` : text);
      M.consoleUI.sent(text, isChat, commandCategory);
      $("console-input").value = "";
      await refreshConsole(); notice("Sent. Review the console output for the result.");
    });
  });
  for (const link of document.querySelectorAll("[data-view]")) link.addEventListener("click", e => { e.preventDefault(); navigate(link.dataset.view); });
  $("restart-level").addEventListener("click", () => navigate("current_restart"));

  function schedule() {
    clearTimeout(timer);
    $("refresh-state").textContent = !prefs.interval ? "Manual refresh" : document.hidden ? "Paused while tab is hidden" : dirty || (view === "current_game" && state.gameDraft) ? "Paused for unsaved edits" : `Background refresh: ${prefs.interval}s`;
    if (!prefs.interval || document.hidden) return;
    timer = setTimeout(tick, Math.min(60000, prefs.interval * 1000 * 2 ** failures));
  }
  async function tick() {
    const focused = document.activeElement;
    const editing = (focused?.matches("input,select,textarea") && !focused.closest(".refresh-bar")) || dirty || (view === "current_game" && state.gameDraft) || !!document.querySelector("dialog[open]");
    if (state.busy || document.hidden || editing) { schedule(); return; }
    await action(async () => {
      try {
        await M.refresh(true);
        if (view === "console") await refreshConsole();
        if (view === "current_players" && !dirty) await displayResponse(await request("current_players"), "current_players");
        failures = 0;
      } catch (error) { failures = Math.min(4, failures + 1); throw error; }
    }, true);
    schedule();
  }
  document.addEventListener("visibilitychange", schedule);
  window.addEventListener("beforeunload", e => { if (dirty || state.gameDraft) { e.preventDefault(); e.returnValue = ""; } });
  renderHistory(); schedule();
  M.admin = { navigate, routeURL, isMutation, renderDocument, renderHistory, dirtyState, refreshCurrent };
})();
