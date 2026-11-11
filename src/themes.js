/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  "use strict";
  const presets = {
    blood: { bg:"#100b0b", ink:"#f4eded", accent:"#ef2929" },
    light: { bg:"#f6f2f3", ink:"#24161b", accent:"#a20b24" },
    contrast: { bg:"#000000", ink:"#ffffff", accent:"#ff3636" },
    green: { bg:"#09120d", ink:"#edf7ef", accent:"#48d57b" },
    blue: { bg:"#0a101c", ink:"#edf3ff", accent:"#61a5ff" },
    white: { bg:"#ffffff", ink:"#181818", accent:"#164fc2" },
    gray: { bg:"#202124", ink:"#f4f4f4", accent:"#b8bdc7" },
    amber: { bg:"#171109", ink:"#fff4dd", accent:"#ffb340" },
    teal: { bg:"#081719", ink:"#e8ffff", accent:"#41d7cb" },
    violet: { bg:"#130d20", ink:"#f4eeff", accent:"#b48bfa" },
    orange: { bg:"#180e08", ink:"#fff1e7", accent:"#ff873d" },
    paper: { bg:"#f4efdf", ink:"#29251b", accent:"#78501d" },
    ice: { bg:"#eef7fc", ink:"#172e3c", accent:"#14608a" }
  };
  const rgb = hex => { if (!/^#[0-9a-f]{6}$/i.test(hex)) throw Error("Use a six-digit hex color."); return [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)); };
  function luminance(hex) { return rgb(hex).map(c => c/255).map(c => c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4).reduce((sum,c,i) => sum+c*[.2126,.7152,.0722][i],0); }
  function contrast(a,b) { const x=luminance(a),y=luminance(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
  function mix(a,b,t) { const x=rgb(a),y=rgb(b); return "#"+x.map((c,i)=>Math.round(c*(1-t)+y[i]*t).toString(16).padStart(2,"0")).join(""); }
  function derive(c) {
    const panel=mix(c.bg,c.ink,.035), line=mix(c.bg,c.ink,.62);
    let muted=mix(c.bg,c.ink,.8); if (contrast(muted,panel)<4.5) muted=c.ink;
    const onAccent=contrast("#000000",c.accent)>contrast("#ffffff",c.accent)?"#000000":"#ffffff";
    const ratios={ text:Math.min(contrast(c.ink,c.bg),contrast(c.ink,panel)), muted:contrast(muted,panel), button:contrast(onAccent,c.accent), focus:Math.min(contrast(c.accent,c.bg),contrast(c.accent,panel)), border:Math.min(contrast(line,c.bg),contrast(line,panel)) };
    return { ...c,panel,line,muted,onAccent,ratios,valid:ratios.text>=4.5&&ratios.muted>=4.5&&ratios.button>=4.5&&ratios.focus>=3&&ratios.border>=3 };
  }
  if (typeof module !== "undefined" && module.exports) { module.exports={presets,contrast,derive}; return; }
  const M=window.ModernAdmin, $=M.$, key="modernadmin:appearance:"+M.base.pathname;
  const names={blood:"Killing Floor - black & red",light:"Light crimson",contrast:"High contrast red",green:"Forest green",blue:"Midnight blue",white:"White & blue",gray:"Graphite gray",amber:"Amber terminal",teal:"Deep teal",violet:"Violet",orange:"Ember orange",paper:"Warm paper",ice:"Ice blue"};
  $("color-preset").replaceChildren(...Object.keys(presets).map(p=>new Option(names[p],p)),new Option("Custom","custom"));
  function apply(c) {
    const d=derive(c); if(!d.valid) throw Error("This theme does not meet the contrast thresholds.");
    for(const [name,value] of Object.entries({bg:d.bg,panel:d.panel,input:d.bg,ink:d.ink,muted:d.muted,line:d.line,accent:d.accent,"on-accent":d.onAccent,danger:d.accent})) document.documentElement.style.setProperty("--"+name,value);
    document.documentElement.style.colorScheme=luminance(d.bg)>.4?"light":"dark";
  }
  function selected() { return {bg:$("color-bg").value,ink:$("color-ink").value,accent:$("color-accent").value}; }
  function validate() {
    const d=derive(selected()); $("apply-colors").disabled=!d.valid;
    $("color-report").textContent=Object.entries(d.ratios).map(([name,ratio])=>name+": "+ratio.toFixed(2)+":1").join(" / ")+(d.valid?" - readable":" - adjust colors before applying");
  }
  function populate(c) { for(const k of ["bg","ink","accent"]) $("color-"+k).value=c[k]; validate(); }
  let saved={preset:"blood",...presets.blood};
  try { const value=JSON.parse(localStorage.getItem(key)); if(value&&derive(value).valid) saved=Object.hasOwn(presets,value.preset)?{preset:value.preset,...presets[value.preset]}:value; } catch {}
  populate(saved); apply(saved); $("color-preset").value=Object.hasOwn(presets,saved.preset)?saved.preset:"custom";
  $("color-preset").addEventListener("change",()=>{const p=presets[$("color-preset").value];if(p)populate(p);});
  for(const k of ["bg","ink","accent"]) $("color-"+k).addEventListener("input",()=>{$("color-preset").value="custom";validate();});
  $("appearance-form").addEventListener("submit",e=>{e.preventDefault();const c=selected();if(!derive(c).valid)return;apply(c);try{localStorage.setItem(key,JSON.stringify({preset:$("color-preset").value,...c}));M.notice("Theme saved on this browser.");}catch{M.notice("Theme applied for this tab; browser storage is unavailable.");}});
  M.colors={presets,contrast,derive};
})();
