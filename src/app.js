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
  const state = { maps: [], gameType: "", busy: false, ready: false, pendingMap: null, gameDraft: false, roster: [] };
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
    const blocked = (state.busy && !state.background) || !state.ready;
    $("refresh").disabled = state.busy && !state.background;
    $("map-select").disabled = blocked;
    $("game-select").disabled = blocked || !state.gameTypes?.length;
    $("change-map").disabled = blocked || !$("map-select").value;
    const unsupported = ($("game-select").value || state.gameType).toLowerCase() !== "kfmod.kfgametype";
    for (const id of ["read-theme", "include-theme", "theme-select"]) $(id).disabled = blocked || unsupported;
    if (unsupported) $("include-theme").checked = false;
  }
  async function action(fn, background = false) {
    if (state.busy && state.background && !background) await new Promise(resolve => document.addEventListener("modernadmin:idle",resolve,{once:true}));
    if (state.busy) return;
    state.busy = true; state.background = background; controls();
    try { await fn(); }
    catch (error) { notice(error.message, true); }
    finally { state.busy = false; state.background = false; controls(); document.dispatchEvent(new Event("modernadmin:idle")); }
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
    const signature = JSON.stringify(matches.map(m => [m.label,m.value]));
    if ($("map-select").dataset.options !== signature) {
      $("map-select").replaceChildren(...matches.map((map) => new Option(map.label, map.value)));
      $("map-select").dataset.options = signature;
    }
    if (state.gameDraft && matches.some((map) => map.value === previous)) $("map-select").value = previous;
    else if(matches.some(map=>map.selected)) $("map-select").value = matches.find(map=>map.selected).value;
    controls();
  }
  function renderPlayers(doc) {
    state.roster = [];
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
          const stats = {};
          for (const metric of ["kills", "deaths", "suicides", "team kills", "score", "money", "ping"]) {
            const i = headers.indexOf(metric), raw = i >= 0 ? row.cells[i].textContent.trim() : "";
            if (raw !== "" && Number.isFinite(Number(raw))) stats[metric] = Number(raw);
          }
          state.roster.push({ name: row.cells[indexes[0]].textContent.trim().slice(0, 128), stats });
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
    const signature = JSON.stringify(rows.map(row => row.textContent));
    if ($("players").dataset.rows !== signature) {
      $("players").replaceChildren(...rows); $("players").dataset.rows = signature;
    }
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
      const serverMaps = options(mapSelect).filter((map) => map.value && !/[?\r\n]/.test(map.value));
      state.gameType = gameSelect?.value || "";
      state.gameTypes = gameSelect ? options(gameSelect) : [];
      if (!state.gameDraft) {
        state.maps = serverMaps;
        const signature = JSON.stringify(state.gameTypes);
        if ($("game-select").dataset.options !== signature) {
          $("game-select").replaceChildren(...state.gameTypes.map(g => new Option(g.label, g.value, g.selected, g.selected)));
          $("game-select").dataset.options = signature;
        }
        $("game-select").value = state.gameType;
      }
      const current = serverMaps.find((map) => map.selected);
      $("current-map").textContent = current?.label || "Unknown";
      $("game-type").textContent = gameSelect?.selectedOptions[0]?.textContent || "Current game type";
      renderPlayers(doc); renderMaps();
      $("updated").textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      state.ready = true; connection("Connected", "online");
      const sample = { map: current?.label || "Unknown", gameType: state.gameType, roster: state.roster, players: Number.isFinite(Number($("player-count").textContent)) ? Number($("player-count").textContent) : null };
      document.dispatchEvent(new CustomEvent("modernadmin:sample", { detail: sample }));
      if (window.ModernAdmin.history?.enabled()) await window.ModernAdmin.history.observe(sample);
      if (state.pendingMap && current?.value.toLowerCase() === state.pendingMap.toLowerCase()) {
        notice(`Map loaded: ${current.label}. Read settings to check the active zed collection.`); state.pendingMap = null;
      } else if (state.pendingMap) {
        notice("The requested map has not been confirmed. Wait for the transition and refresh again; check the original console if it does not load.", true);
      } else if (!background) notice("");
    } catch (error) { state.ready = false; window.ModernAdmin.history?.gap(); connection("Unavailable", "error"); throw error; }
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
  $("refresh").addEventListener("click", () => action(() => window.ModernAdmin.admin?.refreshCurrent ? window.ModernAdmin.admin.refreshCurrent() : refresh()));
  $("map-search").addEventListener("input", renderMaps);
  $("read-theme").addEventListener("click", () => action(readThemes));
  for (const id of ["map-select", "include-theme", "theme-select"]) $(id).addEventListener("change", () => { state.gameDraft = true; });
  $("game-select").addEventListener("change", () => {
    state.gameDraft = true;
    const value = $("game-select").value;
    action(async () => {
    state.ready = false; controls();
    // Stock SwitchGameType selects a preview configuration; it does NOT travel.
    let doc;
    try { doc = await request("current_game", { GameTypeSelect: value, SwitchGameType: "Switch" }); }
    catch(error) { state.gameDraft = false; throw error; }
    const maps = doc.querySelector('select[name="MapSelect"]');
    if (!maps) { state.ready = false; state.gameDraft = false; throw Error("Could not load maps for this game type. Refresh before applying."); }
    state.maps = options(maps).filter(m => m.value && !/[?\r\n]/.test(m.value)); state.ready = true; renderMaps();
    notice("Game type staged. Select its map, then load the session once.");
    });
  });
  $("map-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (state.busy && state.background) await new Promise(resolve => document.addEventListener("modernadmin:idle",resolve,{once:true}));
    if (!state.ready || state.busy) return;
    const map = state.maps.find((item) => item.value === $("map-select").value);
    if (!map) return;
    $("confirmation-text").textContent = `Load ${map.label} with ${$("game-select").selectedOptions[0]?.textContent || state.gameType}${$("include-theme").checked ? " and " + themes[$("theme-select").value] + " zeds" : ""}? This ends the current match for all connected players.`+($("include-theme").checked ? " The appearance change sends raw SET, which can block perk/stat progression until the server process restarts. Loading the next map does not clear that restriction. Continue with this progression-affecting change?" : "");
    $("confirmation").returnValue = "cancel";
    $("confirmation").showModal();
  });
  $("confirmation").addEventListener("close", () => {
    if ($("confirmation").returnValue !== "confirm") return;
    const map = state.maps.find((item) => item.value === $("map-select").value);
    if (!map || !state.ready) return;
    action(async () => {
      if ($("include-theme").checked) {
        const chosen = $("theme-select").value;
        if (!Object.hasOwn(themes, chosen)) throw Error("Unsupported appearance.");
        $("next-theme").textContent = "Unconfirmed";
        await command(`set KFMod.KFGameType SpecialEventType ${chosen}`);
        if (await readNextTheme() !== chosen) throw Error("Appearance unconfirmed; session was not loaded. Inspect the console before retrying.");
      }
      state.pendingMap = map.value;
      state.ready = false;
      $("active-theme").textContent = "Unknown until checked";
      connection("Map change requested", "busy");
      // Do not retry: even a lost response may have executed the travel request.
      const game = $("game-select").value || state.gameType;
      const switchKey = game === state.gameType ? "SwitchMap" : "SwitchGameTypeAndMap";
      document.dispatchEvent(new Event("modernadmin:travel"));
      await request("current_game", { MapSelect: map.value, GameTypeSelect: game, [switchKey]: "Switch" });
      state.gameDraft = false;
      notice("Session-load request sent. Refresh after loading to verify. A lost response must not be retried automatically.");
    });
  });
  window.ModernAdmin = { $, state, base, request, command, consoleText, refresh, action, notice, connection, controls };
  action(() => refresh());
})();
