/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  "use strict";
  const fields=[
    ["getmaxtickrate","Effective tick cap",null,null," Hz"],
    ["getcurrenttickrate","Current tick rate",null,null," Hz"],
    ["getall KFMod.KFGameReplicationInfo WaveNumber","Wave index (zero-based)","KFGameReplicationInfo","WaveNumber"],
    ["getall KFMod.KFGameReplicationInfo FinalWave","Final wave index","KFGameReplicationInfo","FinalWave"],
    ["getall KFMod.KFGameReplicationInfo MaxMonsters","Zeds remaining (HUD counter)","KFGameReplicationInfo","MaxMonsters"],
    ["getall KFMod.KFGameReplicationInfo TimeToNextWave","Trader countdown","KFGameReplicationInfo","TimeToNextWave"," s"],
    ["getall KFMod.KFGameReplicationInfo bWaveInProgress","Wave in progress","KFGameReplicationInfo","bWaveInProgress"],
    ["getall KFMod.KFGameReplicationInfo ElapsedTime","Game clock","KFGameReplicationInfo","ElapsedTime"," s"],
    ["getall KFMod.KFGameType ZombiesKilled","Zeds killed this wave","KFGameType","ZombiesKilled"],
    ["getall KFMod.KFGameType bTradingDoorsOpen","Trader open","KFGameType","bTradingDoorsOpen"],
    ["getall KFMod.KFGameType GameDifficulty","Active difficulty value","KFGameType","GameDifficulty"]
  ];
  function parse(text,field,map) {
    const last=text.split(/>\s*WebAdmin:\s*/).at(-1).trim();
    if(!field[2])return /^\d+(\.\d+)?$/.test(last)?Number(last):null;
    const pattern=new RegExp("(?:^|\\s|\\))"+field[2]+"\\s+([\\w.-]+)\\."+field[3]+"\\s*=\\s*(True|False|-?\\d+(?:\\.\\d+)?)(?=\\s*(?:\\d+\\)|$))","gi");
    const found=[...last.matchAll(pattern)].filter(m=>m[1].toLowerCase().startsWith(map.toLowerCase()+".")).at(-1);
    if(!found)return null;
    return /^(True|False)$/i.test(found[2])?found[2].toLowerCase()==="true":Number(found[2]);
  }
  function difficulty(value){return value+' - '+({1:'Beginner',2:'Normal',4:'Hard',5:'Suicidal',7:'Hell on Earth'}[value]||'Custom / unknown');}
  if(typeof module!=="undefined"&&module.exports){module.exports={fields,parse,difficulty};return;}
  const M=window.ModernAdmin,$=M.$;
  function clear(){ $("diagnostic-values").replaceChildren();$("diagnostic-state").textContent="Not sampled. Read-only queries run only when requested."; }
  $("read-diagnostics").addEventListener("click",()=>M.action(async()=>{
    const button=$("read-diagnostics");button.disabled=true;clear();
    try {
      const before=await M.request("current_game");
      const map=before.querySelector('[name="MapSelect"]')?.value;
      if(!map||before.querySelector('[name="GameTypeSelect"]')?.value.toLowerCase()!=="kfmod.kfgametype")throw Error("Diagnostics require the stock Killing Floor game type and map controls.");
      $("diagnostic-state").textContent="Sampling "+map+"...";
      const cells=fields.map(f=>{const group=M.panels.el("div"),value=M.panels.el("dd","Unavailable");group.append(M.panels.el("dt",f[1]),value);$("diagnostic-values").append(group);return value;});
      let previous=await M.consoleText();
      for(let i=0;i<fields.length;i++){
        await M.command(fields[i][0]);const output=await M.consoleText();
        const value=output===previous?null:parse(output,fields[i],map);
        previous=output;
        cells[i].textContent=value===null?"Unavailable":fields[i][3]==='GameDifficulty'?difficulty(value):typeof value==="boolean"?(value?"Yes":"No"):(Number.isInteger(value)?value:value.toFixed(2))+(fields[i][4]||"");
      }
      const after=await M.request("current_game");
      if(after.querySelector('[name="MapSelect"]')?.value.toLowerCase()!==map.toLowerCase()){clear();throw Error("Map changed during sampling; discarded the mixed snapshot. Read again after loading.");}
      $("diagnostic-state").textContent=map+" - sampled "+new Date().toLocaleTimeString()+". Sequential readings, not a synchronized snapshot.";
    } finally {button.disabled=false;}
  }));
  document.addEventListener("modernadmin:travel",clear);
  M.diagnostics={fields,parse};
})();
