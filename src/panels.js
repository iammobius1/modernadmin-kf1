/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  "use strict";
  const M = window.ModernAdmin;
  const labels = { MinPlayers: "Minimum players", addnum: "Quantity", botaction: "Action", GameTypeSelect: "Game type", MapListNum: "Map rotation", ListName: "Rotation name", ExcludeMapsSelect: "Available maps", IncludeMapsSelect: "Maps in rotation", MoveMapCount: "Move by positions", GameDifficulty: "Difficulty", IPMask: "IP mask", AcceptDeny: "Policy", GameSec: "Security level" };
  const words = value => labels[value] || value.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_\.]/g, " ").trim();
  function el(tag, text, cls) { const node = document.createElement(tag); if (text) node.textContent = text; if (cls) node.className = cls; return node; }
  function describe(source, target) {
    const cell = source.closest("td"), row = source.closest("tr");
    const textWithoutInputs = node => {
      const copy = node.cloneNode(true); for (const x of copy.querySelectorAll("input,select,textarea,button,script,style,table")) x.remove();
      return copy.textContent.replace(/\s+/g, " ").trim().slice(0, 240);
    };
    const ownLabel = source.closest("label");
    let label = ownLabel ? textWithoutInputs(ownLabel) : "";
    if (!label && /checkbox|radio/.test(source.type)) label = cell ? textWithoutInputs(cell) : source.nextSibling?.textContent?.trim();
    if (!label && cell?.previousElementSibling && !cell.previousElementSibling.querySelector("input,select,textarea")) label = textWithoutInputs(cell.previousElementSibling);
    target.dataset.label = labels[source.name] || label || words(source.name || source.type);
    // Stock PlayInfo places its description on the label span, not the input.
    // Preserve that server-supplied help before the legacy table is rebuilt.
    const settingsHint = source.getAttribute("title") || cell?.previousElementSibling?.querySelector("[title]")?.getAttribute("title");
    if (settingsHint?.trim()) { const help = settingsHint.replace(/\u00a0/g, " ").trim(); target.dataset.help = help; target.title = help; }
    if (source.name === "MinPlayers") target.dataset.help = "Bot-fill target: humans + bots, not a minimum number of humans needed to start. KF normally disables friendly bots (bNoBots=True), so raising this does not create them. Bot commands can disable perk/achievement progress; leave at 0 for a normal human-only server.";
    if (!target.dataset.help && /checkbox|radio/.test(source.type) && cell?.nextElementSibling && !cell.nextElementSibling.querySelector("input,select,textarea")) target.dataset.help = textWithoutInputs(cell.nextElementSibling);
    if (row && /^Bot\d/i.test(source.name)) target.dataset.label = cell ? textWithoutInputs(cell) : source.value;
  }
  function field(control) {
    if (control.type === "hidden") return control;
    const wrapper = el("label", "", /checkbox|radio/.test(control.type) ? "choice" : "field");
    const text = el("span", control.dataset.label || words(control.name));
    if (/checkbox|radio/.test(control.type)) { wrapper.append(control, text); }
    else wrapper.append(text, control);
    if (control.dataset.identity) {
      const identity = el("code", control.dataset.identity, "mutator-identity");
      identity.title = "Registered mutator class. Matching display names can refer to different implementations.";
      wrapper.append(identity);
    }
    if (control.dataset.help) wrapper.append(el("small", control.dataset.help, "field-help"));
    return wrapper;
  }
  function group(title, help) { const node = el("fieldset", "", "form-group"); node.append(el("legend", title)); if (help) node.append(el("p", help, "field-note")); return node; }
  function normalize(container, route, menu = false) {
    const name = route.split("?")[0];
    // Capture associations BEFORE moving table-owned controls out of their legacy wrappers.
    const records = [...container.querySelectorAll("form")].map(form => ({ form, controls: [...form.elements] }));
    if (!records.length) {
      const tables=[...container.querySelectorAll("table")].filter(t=>!t.querySelector("table")&&t.rows.length>1);
      if(tables.length){container.replaceChildren(...tables);for(const t of tables)t.classList.add("data-table");}
      else if(menu){const nav=el("div","","inline-links");nav.append(...container.querySelectorAll("a[href]"));container.replaceChildren(nav);}
      else {const text=container.textContent.replace(/\s+/g," ").trim();const links=[...container.querySelectorAll("a[href]")];const block=el("div","","response-content");block.append(el("p",text));if(links.length){const nav=el("div","","inline-links");nav.append(...links);block.append(nav);}container.replaceChildren(block);}
      return;
    }
    const out = document.createDocumentFragment();
    const warnings = [...container.querySelectorAll("p")].filter(p => /perk|progression|restart|whitelist|password|warning/i.test(p.textContent) && !p.querySelector("input,select,a"));
    for (const p of warnings) out.append(el("p", p.textContent.trim(), "field-note"));
    if (name === "current_mutators") out.append(el("p", "Independent mutators can be combined. Each exclusive group allows one choice, or None. Save stages the selection; loading a session applies the server's selected mutators. Eligibility for perk progression depends on the mutators you select.", "field-note"));
    if (name === "current_bots") out.append(el("p", "Change bot quantity, or select individual bots. These are separate operations; quantity changes do not reload the map. Disabled selections are unavailable in the current game state.", "field-note"));
    for (const { form, controls } of records) {
      const playerTables=name==="current_players"?[...container.querySelectorAll("table")].filter(t=>!t.querySelector("table")&&t.rows.length>1):[];
      const tableControls=new Set(playerTables.flatMap(t=>[...t.querySelectorAll("input,select,button")]));
      form.replaceChildren(); form.className = menu ? "menu-form" : "managed-form";
      const fields = controls.filter(c => !["submit", "reset", "button", "hidden"].includes(c.type)&&!tableControls.has(c));
      const buttons = controls.filter(c => ["submit", "reset", "button"].includes(c.type));
      for (const c of controls.filter(c => c.type === "hidden")) form.append(c);
      if (name === "current_players") {
        const roster=group('Player moderation','Select Kick, Session ban or Ban beside the relevant players, then apply the selected actions.');
        if(playerTables.length){const wrap=el('div','','table-scroll');wrap.append(...playerTables);roster.append(wrap);}
        const minimum=group('Minimum players','This setting is separate from player moderation.');
        for(const c of fields)(c.name==='MinPlayers'?minimum:roster).append(field(c));
        for(const b of buttons){if(/^Refresh$/i.test(b.name))continue;if(b.name==='SetMinPlayers'){b.title='Save only the minimum-player bot-fill target. Selected Kick/Ban boxes are not submitted.';minimum.append(b);}else{b.title='Apply the checked player moderation actions only. Does not change Minimum players.';roster.append(b);}}
        form.append(roster);if(minimum.querySelector('input,select,button'))form.append(minimum);out.append(form);continue;
      } else if (name === "current_mutators") {
        const independent = group("Independent selections", "Select any combination of checkboxes.");
        const independentGrid = el("div", "", "choice-grid"); independent.append(independentGrid);
        const groups = new Map();
        const exactChoices=new Set();
        const choices=fields.filter(control=>{
          const signature=control.type+":"+control.name+":"+control.value;
          if(exactChoices.has(signature))return false;exactChoices.add(signature);return true;
        });
        const duplicateLabels=new Set(choices.map(c=>c.dataset.label).filter((label,i,all)=>all.indexOf(label)!==i));
        for (const control of choices) {
          if(duplicateLabels.has(control.dataset.label)) {
            // Stock independent choices use class names as field names; grouped
            // choices (and some third-party handlers) use the submitted value.
            control.dataset.identity=control.type==="radio" || !control.name.includes(".") ? control.value : control.name;
            control.setAttribute("aria-label", control.dataset.label + " (" + control.dataset.identity + ")");
          }
          if (control.type === "radio") {
            if (!groups.has(control.name)) { const box = group(words(control.name), "Choose one option."); box.classList.add("exclusive-group"); groups.set(control.name, box); form.append(box); }
            groups.get(control.name).append(field(control));
          } else independentGrid.append(field(control));
        }
        for (const [groupName, box] of groups) if (![...box.querySelectorAll("input")].some(c => c.value === "None")) {
          const none = document.createElement("input"); none.type = "radio"; none.name = groupName; none.value = "None"; none.dataset.label = "None"; none.setAttribute("form", form.id); none.checked = !box.querySelector(":checked"); box.insertBefore(field(none),box.children[2]||null);
        }
        if (independentGrid.childElementCount) form.append(independent);
      } else if (name === "current_bots") {
        const quantity = group("Quantity"), roster = group("Individual bots"), grid = el("div", "", "choice-grid");
        const inputs = el("div", "", "field-grid");
        for (const c of fields) (/checkbox|radio/.test(c.type) ? grid : inputs).append(field(c));
        quantity.append(inputs); roster.append(grid);
        for (const b of buttons) {
          if (b.name.toLowerCase() === "addbotnum") { b.value = "Apply quantity"; quantity.append(b); }
          else if (b.name.toLowerCase() === "selectbots") { b.value = "Apply bot selection"; roster.append(b); }
          else form.append(b);
        }
        form.append(quantity, roster); out.append(form); continue;
      } else if(name==="defaults_maps") {
        const meta=el("div","","field-grid"),lists=el("div","","rotation-lists"),ordering=el("div","","rotation-order"),operations=el("div","","form-actions"),transfer=el("div","","rotation-transfer");
        const hints={View:"Open the selected saved rotation for editing. Does not activate it or load a map.",Save:"Save the working maps, order and rotation name to the selected rotation. Does not activate another rotation.",Use:"Save and activate this rotation for future map cycling. Does not immediately travel to a map.",New:"Create a new rotation using this name and the working map list.",Delete:"Delete the selected rotation from the server.",">":"Add selected available maps to the working rotation.","<":"Remove selected maps from the working rotation.",">>":"Add all available maps to the working rotation.","<<":"Remove every map from the working rotation.",Up:"Move selected rotation maps up by the position count.",Down:"Move selected rotation maps down by the position count."};
        const help=el("p","Load opens a rotation. Apply & save stores edits; Apply & use saves and activates it for future map cycling. Arrows and drops only queue local edits. Applying uses sequential stock requests; it does not load a map.","field-note rotation-help");
        help.id=form.id+"-help";
        for(const c of fields){if(c.multiple)continue;else if(c.name==="MoveMapCount")ordering.append(field(c));else meta.append(field(c));}
        for(const b of buttons){b.title=hints[b.name==="MoveMap"?b.value.trim():b.name]||b.value;b.setAttribute("aria-label",b.title);b.setAttribute("aria-describedby",help.id);if(b.name==="MoveMap"&&/Up|Down/.test(b.value))ordering.append(b);else if(b.name==="MoveMap")transfer.append(b);else operations.append(b);}
        const available=fields.find(c=>c.name==="ExcludeMapsSelect"),included=fields.find(c=>c.name==="IncludeMapsSelect");
        if(available)lists.append(field(available));lists.append(transfer);if(included)lists.append(field(included));
        form.append(meta,operations,help,lists,ordering);M.rotation?.enhance(form);out.append(form);continue;
      } else {
        // PlayInfo supplies an ordered list, not a column layout. Preserve it
        // for all plugins so neighboring controls never wrap across grid rows.
        const grid = el("div", "", name === "defaults_rules" ? "settings-list" : "field-grid");
        for (const c of fields) grid.append(field(c));
        form.append(grid);
      }
      const actions = el("div", "", "form-actions");
      for (const button of buttons) {
        if (/^(setmutes|Save|mod|submit)$/i.test(button.name)) button.dataset.actionLabel = "apply";
        actions.append(button);
      }
      form.append(actions); out.append(form);
    }
    // Keep handler navigation and descriptive text, but never carry decorative nested tables.
    const links = [...container.querySelectorAll("a[href]")].filter(a => a.getAttribute("href") !== "#");
    if (links.length) { const nav = el(menu?"nav":"div", "", menu?"section-tabs":"inline-links"); if(menu){nav.setAttribute("aria-label","Configuration sections");nav.append(el("strong",name==="defaults_menu"?"Configuration sections":"Administration sections","section-tabs-label"));} nav.append(...links); out.append(nav); }
    container.replaceChildren(out);
  }
  M.panels = { describe, normalize, el };
})();
