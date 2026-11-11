/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  "use strict";
  const M=window.ModernAdmin, $=M.$, key="modernadmin:matches:"+M.base.pathname, days=7*86400000;
  const metrics=["kills","deaths","suicides","team kills","score","money","ping"];
  let enabled=false, clockEnabled=false, lastClockQuery=0, records=[], current=null, interrupted=true, storage=true;
  const cleanStats=value=>Object.fromEntries(metrics.filter(k=>Number.isFinite(value?.[k])).map(k=>[k,value[k]]));
  const text=value=>typeof value==="string"?value.slice(0,128):"";
  function cleanRecord(r){
    if(!r||!Number.isFinite(r.start)||!Number.isFinite(r.last)||r.last<Date.now()-days||r.start>Date.now())return null;
    return {start:r.start,last:r.last,map:text(r.map),gameType:text(r.gameType),reason:text(r.reason),gameSeconds:Number.isFinite(r.gameSeconds)?r.gameSeconds:null,players:Array.isArray(r.players)?r.players.slice(0,128).filter(p=>p&&typeof p.name==="string"&&Number.isFinite(p.first)&&Number.isFinite(p.last)).map(p=>({key:text(p.key),name:text(p.name),first:p.first,last:p.last,present:false,stats:cleanStats(p.stats)})):[],events:Array.isArray(r.events)?r.events.slice(-1000).filter(e=>e&&Number.isFinite(e.time)&&typeof e.text==="string").map(e=>({time:e.time,text:e.text.slice(0,240)})):[]};
  }
  try{const saved=JSON.parse(localStorage.getItem(key)||"null");enabled=saved?.enabled===true;clockEnabled=saved?.clockEnabled===true;records=Array.isArray(saved?.records)?saved.records.slice(-100).map(cleanRecord).filter(Boolean):[];}catch{storage=false;}
  function persist(){
    records=records.filter(r=>r.last>Date.now()-days).slice(-100);
    let encoded=JSON.stringify({enabled,clockEnabled,records});while(encoded.length>1000000&&records.length>1){records.shift();encoded=JSON.stringify({enabled,clockEnabled,records});}
    try{localStorage.setItem(key,encoded);storage=true;}catch{storage=false;}
  }
  function event(message,time=Date.now()){if(!current)return;current.events.push({time,text:message.slice(0,240)});current.events=current.events.slice(-1000);}
  const node=(tag,value,cls)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;};
  function render(){
    $("match-storage").textContent=records.length+"/100 observed sessions, up to 7 days. "+(storage?"Browser-local storage.":"Storage unavailable; this tab only.");
    $("match-list").replaceChildren(...records.slice().reverse().map(r=>{
      const card=node("details",undefined,"match-card");card.open=r===current;
      card.append(node("summary",r.map+" / "+new Date(r.start).toLocaleString()+" / "+r.players.length+" players observed"));
      card.append(node("p","Observed for "+Math.max(0,Math.round((r.last-r.start)/60000))+" minutes. "+(r.reason||"Observation in progress")+". Last sampled game clock: "+(r.gameSeconds===null||r.gameSeconds===undefined?"unavailable":r.gameSeconds+" seconds")+". Stock KF1 Score is cash, not kills. Same-map restarts and final results cannot always be identified.","match-meta"));
      const wrap=node("div",undefined,"table-scroll"),table=node("table"),head=node("tr");
      for(const title of ["Player","First seen","Last seen","Kills","Deaths","Suicides","Team kills","Last score","Money","Ping"])head.append(node("th",title));
      const thead=node("thead"),tbody=node("tbody");thead.append(head);
      for(const p of r.players){const tr=node("tr");for(const v of [p.name,new Date(p.first).toLocaleTimeString(),new Date(p.last).toLocaleTimeString(),...metrics.map(k=>p.stats[k]??"Unavailable")])tr.append(node("td",v));tbody.append(tr);}
      table.append(thead,tbody);wrap.append(table);card.append(wrap);
      const list=node("ol",undefined,"timeline");for(const e of r.events)list.append(node("li",new Date(e.time).toLocaleTimeString()+" - "+e.text));card.append(list);return card;
    }));
    if(!records.length)$("match-list").append(node("p","Enable match recording, then refresh or enable background refresh to collect observations.","field-note"));
  }
  function extraStats(doc){
    const result=new Map();
    for(const table of doc.querySelectorAll("table")){
      const row=table.rows[0];if(!row)continue;
      const headers=[...row.cells].map(c=>c.textContent.trim().toLowerCase());
      const nameIndex=headers.findIndex(h=>["name","player","player name"].includes(h));if(nameIndex<0||!headers.includes("score"))continue;
      for(const row of [...table.rows].slice(1)){
        if(row.cells.length!==headers.length)continue;
        const name=row.cells[nameIndex].textContent.trim().replace(/ \((Ready|Spectator|Bot)\)\s*$/,""),stats={};
        for(const metric of metrics){const i=headers.indexOf(metric),raw=i>=0?row.cells[i].textContent.trim():"";if(raw!==""&&Number.isFinite(Number(raw)))stats[metric]=Number(raw);}
        if(result.has(name))result.set(name,null);else result.set(name,stats);
      }
    }
    return result;
  }
  async function readClock(map){
    const before=await M.consoleText();
    await M.command("getall KFMod.KFGameReplicationInfo ElapsedTime");
    const after=await M.consoleText();if(after===before)return null;
    const matches=[...after.matchAll(/(?:^|\s|\))KFGameReplicationInfo\s+([\w.-]+)\.ElapsedTime\s*=\s*(\d+)/g)];
    const match=matches.filter(m=>m[1].toLowerCase().startsWith(map.toLowerCase()+".")).at(-1);
    return match?Number(match[2]):null;
  }
  async function observe(sample){
    if(!enabled||sample.players===null||sample.map==="Unknown"){interrupted=true;return;}
    const now=Date.now(), wasGap=interrupted||(current&&now-current.last>180000);
    let extra=new Map();try{extra=extraStats(await M.request("current_players"));}catch{/* Score permissions can differ from scoreboard permissions. */}
    let gameSeconds=null;
    if(clockEnabled&&(!lastClockQuery||now-lastClockQuery>=30000||current?.map!==sample.map)){
      lastClockQuery=now;try{gameSeconds=await readClock(sample.map);}catch{/* Optional console access can be denied. */}
    }
    if(!enabled)return;
    const reset=current&&current.map===sample.map&&current.gameType===sample.gameType&&gameSeconds!==null&&Number.isFinite(current.gameSeconds)&&gameSeconds<current.gameSeconds;
    if(!current||current.map!==sample.map||current.gameType!==sample.gameType||reset){
      if(current){event(reset?"Game clock reset observed; possible new match.":"Map/game changed; recorded values are last observed, not certified final scores.",now);current.reason=reset?"Game clock reset observed":"Map/game changed";}
      current={start:now,last:now,map:text(sample.map),gameType:text(sample.gameType),reason:"",players:[],events:[]};records.push(current);
      event(wasGap?"Observation started/resumed mid-session; earlier activity is unknown.":"New map/game observed.",now);
    }else if(wasGap)event("Observation gap; joins/leaves during the gap are unknown.",now);
    if(gameSeconds!==null)current.gameSeconds=gameSeconds;
    const counts=new Map(),seen=new Set();
    for(const entry of sample.roster.slice(0,128)){
      const name=text(entry.name),occurrence=(counts.get(name)||0)+1;counts.set(name,occurrence);
      const identity=name+"#"+occurrence;seen.add(identity);
      let player=current.players.find(p=>p.key===identity);
      if(!player&&current.players.length<128){player={key:identity,name,first:now,last:now,present:true,stats:{}};current.players.push(player);event((wasGap?"First observed: ":"Join observed: ")+name,now);}
      else if(player&&!player.present)event((wasGap?"Present after gap: ":"Rejoin observed: ")+name,now);
      if(player){player.present=true;player.last=now;player.stats={...player.stats,...cleanStats(entry.stats),...cleanStats(extra.get(name))};if(sample.gameType.toLowerCase()==="kfmod.kfgametype"&&Number.isFinite(player.stats.score))player.stats.money=player.stats.score;}
    }
    for(const player of current.players)if(player.present&&!seen.has(player.key)){player.present=false;event((wasGap?"Absent after gap: ":"Leave observed: ")+player.name,now);}
    current.last=now;interrupted=false;persist();render();
  }
  $("remember-matches").checked=enabled;
  $("sample-game-clock").checked=clockEnabled;
  $("sample-game-clock").addEventListener("change",()=>{clockEnabled=$("sample-game-clock").checked;lastClockQuery=0;persist();});
  $("remember-matches").addEventListener("change",()=>{enabled=$("remember-matches").checked;interrupted=true;if(!enabled&&current){event("Recording paused; subsequent activity unknown.");current.reason="Recording paused";current=null;}persist();render();});
  $("clear-history").addEventListener("click",()=>{records=[];current=null;interrupted=true;persist();render();});
  $("export-history").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({format:"modernadmin-observations-v1",exported:new Date().toISOString(),records},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="kf-match-observations.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)interrupted=true;});
  document.addEventListener("modernadmin:travel",()=>{event("Session load requested; outcome unconfirmed until observed.");persist();});
  M.history={enabled:()=>enabled,observe,gap:()=>{interrupted=true;},render,extraStats};render();
})();
