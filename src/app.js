/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const themes = {
    ET_None: "Regular", ET_SummerSideshow: "Summer sideshow",
    ET_HillbillyHorror: "Halloween", ET_TwistedChristmas: "Christmas"
  };
  const collections = {
    "kfmod.kfmonsterscollection": "Regular", "kfmod.kfmonsterssummer": "Summer sideshow",
    "kfmod.kfmonstershalloween": "Halloween", "kfmod.kfmonstersxmas": "Christmas"
  };
  const base = new URL(location.href);
  base.search = ""; base.hash = "";
  base.pathname = base.pathname.replace(/\/rootframe(?:\.htm)?\/?$/i, "/");
  if (!base.pathname.endsWith("/")) base.pathname += "/";
  const endpoint = (route) => new URL(route, base);
  const state = { maps: [], gameType: "", busy: false, ready: false, pendingMap: null };
  for (const link of document.querySelectorAll("[data-route]")) link.href = endpoint(link.dataset.route);

  function notice(message, error = false) {
    $("notice").textContent = message;
    $("notice").dataset.error = String(error);
    $("notice").hidden = !message;
  }
  function connection(message, kind) {
    $("connection").textContent = message; $("connection").dataset.state = kind;
  }
  function controls() {
    const blocked = state.busy || !state.ready;
    $("refresh").disabled = state.busy;
    $("map-select").disabled = blocked;
    $("change-map").disabled = blocked || !$("map-select").value;
    const unsupported = state.gameType.toLowerCase() !== "kfmod.kfgametype";
    for (const id of ["read-theme", "save-theme", "theme-select"]) $(id).disabled = blocked || unsupported;
  }
  async function action(fn) {
    if (state.busy) return;
    state.busy = true; controls();
    try { await fn(); }
    catch (error) { notice(error.message, true); }
    finally { state.busy = false; controls(); }
  }
  async function request(route, form) {
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 10000);
    try {
      const url = endpoint(route);
      if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) throw new Error("Blocked request outside this WebAdmin instance.");
      const response = await fetch(url, {
        method: form ? "POST" : "GET", body: form ? new URLSearchParams(form) : undefined,
        // UWeb rejects the charset suffix fetch otherwise adds to URLSearchParams.
        headers: form ? { "Content-Type": "application/x-www-form-urlencoded" } : undefined,
        credentials: "same-origin", cache: "no-store", redirect: "error", signal: abort.signal
      });
      if (!response.ok) throw new Error(`WebAdmin returned HTTP ${response.status}. Check your login and privileges.`);
      // KF1 commonly serves Windows-1252/Latin-1 templates. Respect its declared charset.
      const charset = /charset\s*=\s*["']?([^;\s"']+)/i.exec(response.headers.get("content-type") || "")?.[1] || "windows-1252";
      const html = new TextDecoder(charset).decode(await response.arrayBuffer());
      return new DOMParser().parseFromString(html, "text/html");
    } catch (error) {
      if (error.name === "AbortError") throw new Error("WebAdmin timed out. The game may be changing maps. Requests are never retried automatically.");
      throw error;
    } finally { clearTimeout(timeout); }
  }
  function options(select) {
    return Array.from(select.options, (option) => ({ value: option.value, label: option.textContent.trim(), selected: option.hasAttribute("selected") }));
  }
  function renderMaps() {
    const previous = $("map-select").value;
    const search = $("map-search").value.toLowerCase();
    const matches = state.maps.filter((map) => map.label.toLowerCase().includes(search));
    $("map-select").replaceChildren(...matches.map((map) => new Option(map.label, map.value)));
    if (matches.some((map) => map.value === previous)) $("map-select").value = previous;
    controls();
  }
  function renderPlayers(doc) {
    const table = Array.from(doc.querySelectorAll("table")).find((table) => {
      const row = table.rows[0];
      return row && Array.from(row.cells).some((cell) => cell.textContent.trim().toLowerCase() === "player name");
    });
    const rows = [];
    let count = null;
    if (table) {
      const headers = Array.from(table.rows[0].cells, (cell) => cell.textContent.trim().toLowerCase());
      const indexes = ["player name", "kills", "deaths", "suicides"].map((name) => headers.indexOf(name));
      if (indexes.every((index) => index >= 0)) {
        const source = Array.from(table.rows).slice(1).filter((row) => row.cells.length === headers.length);
        count = source.length;
        for (const row of source) {
          const tr = document.createElement("tr");
          for (const index of indexes) { const td = document.createElement("td"); td.textContent = row.cells[index].textContent; tr.append(td); }
          rows.push(tr);
        }
      }
    }
    $("player-count").textContent = count === null ? "Unknown" : String(count);
    if (!rows.length) {
      const tr = document.createElement("tr"), td = document.createElement("td"); td.colSpan = 4;
      td.textContent = count === 0 ? "No players in the scoreboard." : "Scoreboard unavailable for this account or template language.";
      tr.append(td); rows.push(tr);
    }
    $("players").replaceChildren(...rows);
  }
  async function refresh(background = false) {
    if (!background) { state.ready = false; controls(); connection("Connecting", "busy"); }
    try {
      const doc = await request("current_game");
      const mapSelect = doc.querySelector('select[name="MapSelect"]');
      const gameSelect = doc.querySelector('select[name="GameTypeSelect"]');
      if (!mapSelect || !doc.querySelector('[name="SwitchMap"]')) {
        throw new Error("Expected stock map controls were not found. Your account may lack privileges, or this WebAdmin version is unsupported. Use the original pages.");
      }
      state.maps = options(mapSelect).filter((map) => map.value && !/[?\r\n]/.test(map.value));
      state.gameType = gameSelect?.value || "";
      const current = state.maps.find((map) => map.selected);
      $("current-map").textContent = current?.label || "Unknown";
      $("game-type").textContent = gameSelect?.selectedOptions[0]?.textContent || "Current game type";
      renderPlayers(doc); renderMaps();
      $("updated").textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      state.ready = true; connection("Connected", "online");
      document.dispatchEvent(new CustomEvent("modernadmin:sample", { detail: { map: current?.label || "Unknown", players: Number.isFinite(Number($("player-count").textContent)) ? Number($("player-count").textContent) : null } }));
      if (state.pendingMap && current?.value.toLowerCase() === state.pendingMap.toLowerCase()) {
        notice(`Map loaded: ${current.label}. Read settings to check the active zed collection.`); state.pendingMap = null;
      } else if (state.pendingMap) {
        notice("The requested map has not been confirmed. Wait for the transition and refresh again; check the original console if it does not load.", true);
      } else if (!background) notice("");
    } catch (error) { state.ready = false; connection("Unavailable", "error"); throw error; }
  }
  async function command(text) {
    // Only callers with fixed commands / enumerated values may use this transport.
    const doc = await request("current_console", { SendText: text });
    if (!Array.from(doc.querySelectorAll("frame[src]")).some((frame) => frame.getAttribute("src").includes("current_console_log"))) {
      throw new Error("The console request was not accepted. Check console and game-setting privileges in the original administrator pages.");
    }
  }
  async function consoleText() {
    const doc = await request("current_console_log");
    for (const element of doc.querySelectorAll("script,style")) element.remove();
    for (const br of doc.querySelectorAll("br")) br.replaceWith(doc.createTextNode("\n"));
    return doc.body.textContent.replace(/\u00a0/g, " ");
  }
  async function readNextTheme() {
    await command("get KFMod.KFGameType SpecialEventType");
    const text = await consoleText();
    const matches = Array.from(text.matchAll(/>\s*WebAdmin:\s*(ET_\w+)\s*(?=\n|$)/g));
    const value = matches.at(-1)?.[1];
    if (!Object.hasOwn(themes, value)) throw new Error("Could not read a supported next-map theme. No value will be guessed; inspect the original console.");
    $("next-theme").textContent = themes[value]; $("theme-select").value = value;
    return value;
  }
  async function readThemes() {
    $("next-theme").textContent = "Checking"; $("active-theme").textContent = "Checking";
    try {
      await readNextTheme();
      await command("getall KFMod.KFGameType MonsterCollection");
      const text = await consoleText();
      const matches = Array.from(text.matchAll(/KFGameType\s+([\w.-]+)\.MonsterCollection\s*=\s*Class'([\w.]+)'/g));
      const collection = matches.at(-1)?.[2];
      $("active-theme").textContent = collection ? (collections[collection.toLowerCase()] || collection) : "Unknown (inspect console)";
      notice("Settings read from the server. Next-map settings do not describe the current match's zeds.");
    } catch (error) {
      $("active-theme").textContent = "Unknown";
      if ($("next-theme").textContent === "Checking") $("next-theme").textContent = "Unknown";
      throw error;
    }
  }
  $("refresh").addEventListener("click", () => action(() => refresh()));
  $("map-search").addEventListener("input", renderMaps);
  $("read-theme").addEventListener("click", () => action(readThemes));
  $("theme-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!state.ready || state.gameType.toLowerCase() !== "kfmod.kfgametype") return;
    const chosen = $("theme-select").value;
    if (!Object.hasOwn(themes, chosen)) return;
    action(async () => {
      notice("Saving next-map appearance...");
      $("next-theme").textContent = "Unconfirmed";
      await command(`set KFMod.KFGameType SpecialEventType ${chosen}`);
      const actual = await readNextTheme();
      if (actual !== chosen) throw new Error("The server readback does not match the requested theme. Check the original console; the change is unconfirmed.");
      notice(`${themes[actual]} selected for the next map. The current match has not been restarted.`);
    });
  });
  $("map-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!state.ready || state.busy) return;
    const map = state.maps.find((item) => item.value === $("map-select").value);
    if (!map) return;
    $("confirmation-text").textContent = `Switch to ${map.label}? This ends the current match for all connected players.`;
    $("confirmation").returnValue = "cancel";
    $("confirmation").showModal();
  });
  $("confirmation").addEventListener("close", () => {
    if ($("confirmation").returnValue !== "confirm") return;
    const map = state.maps.find((item) => item.value === $("map-select").value);
    if (!map || !state.ready) return;
    action(async () => {
      state.pendingMap = map.value;
      state.ready = false;
      $("active-theme").textContent = "Unknown until checked";
      connection("Map change requested", "busy");
      // Do not retry: even a lost response may have executed the travel request.
      await request("current_game", { MapSelect: map.value, SwitchMap: "Switch" });
      notice("Map-change request sent. Wait for the game to load, then refresh the session. This is not yet a confirmation of successful travel.");
    });
  });
  window.ModernAdmin = { $, state, base, request, command, consoleText, refresh, action, notice, connection };
  action(() => refresh());
})();
