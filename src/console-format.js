/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
  const names={GameDifficulty:'Difficulty',GameDiff:'Difficulty',WaveNumber:'Wave index (zero-based)',FinalWave:'Final wave index',MaxMonsters:'Zeds remaining (HUD)',NumMonsters:'Monster count (meaning depends on object)',ZombiesKilled:'Zeds killed this wave',bWaveInProgress:'Wave in progress',bTradingDoorsOpen:'Trader doors open',TimeToNextWave:'Trader countdown',ElapsedTime:'Elapsed game time',bCustomGameLength:'Custom game length',bUsedCheats:'Cheats-used flag',bVACSecured:'Configured VAC security',SpecialEventType:'Next-map zed appearance',MonsterCollection:'Active monster collection',MinPlayers:'Minimum players (bot-fill target)',bNoBots:'Friendly bots disabled',NetServerMaxTickRate:'Configured Internet tick cap',LanServerMaxTickRate:'Configured LAN tick cap'};
  const difficulty={1:'Beginner',2:'Normal',4:'Hard',5:'Suicidal',7:'Hell on Earth'};
  function value(property,raw){
    if(/^(True|False)$/i.test(raw))return raw.toLowerCase()==='true'?'Yes':'No';
    if(['GameDifficulty','GameDiff'].includes(property)&&/^\d+(\.\d+)?$/.test(raw))return Number(raw)+' ('+(difficulty[Number(raw)]||'custom / unknown')+')';
    const events={ET_None:'Regular',ET_SummerSideshow:'Summer',ET_HillbillyHorror:'Halloween',ET_TwistedChristmas:'Christmas'};if(events[raw])return events[raw]+' ['+raw+']';
    const collections={KFMonstersCollection:'Regular',KFMonstersSummer:'Summer',KFMonstersHalloween:'Halloween',KFMonstersXmas:'Christmas'};const collection=/^Class'KFMod\.(\w+)'$/.exec(raw);if(collections[collection?.[1]])return collections[collection[1]]+' ['+raw+']';
    if(['ElapsedTime','TimeToNextWave','LobbyTimeOut','LobbyTimeout','TimeBetweenWaves'].includes(property)&&/^-?\d+(\.\d+)?$/.test(raw))return raw+' seconds';
    if(/MaxTickRate$/.test(property)&&/^\d+(\.\d+)?$/.test(raw))return raw+' Hz (configured)';
    return raw;
  }
  function friendly(text){
    return text.split(/(?=>\s*[^\n:]+:)/).map(chunk=>{
      if(!/^>\s*WebAdmin:/.test(chunk.trim()))return chunk;
      const prefix=chunk.match(/^\s*>\s*WebAdmin:\s*/)?.[0]||'',body=chunk.slice(prefix.length),pattern=/(\d+)\)\s+(Class|[\w.]+)\s+([\w.-]+)\.([\w]+)\s*=\s*/g,matches=[...body.matchAll(pattern)];
      // UWeb concatenates values and the next zero-based result index (e.g. 2.0000001)).
      // Recover only a complete sequential index series; otherwise leave the raw text intact.
      if(matches.some((m,i)=>!m[1].endsWith(String(i))))return chunk;
      matches.forEach((m,i)=>{const extra=m[1].length-String(i).length;m.index+=extra;m[0]=m[0].slice(extra);});
      if(matches.length){const leading=body.slice(0,matches[0].index);return prefix+leading+matches.map((m,i)=>{const raw=body.slice(m.index+m[0].length,matches[i+1]?.index??body.length).trim();const label=names[m[4]]||m[4].replace(/^b(?=[A-Z])/,'').replace(/([a-z0-9])([A-Z])/g,'$1 $2');return label+': '+value(m[4],raw)+' ['+(m[2]==='Class'?'class default: ':'object: ')+m[3]+']';}).join('\n')+'\n';}
      const simple=body.trim();if(/^Unrecognized property/i.test(simple))return prefix+'This build does not expose the requested property. '+simple+'\n';
      if(/^Unrecognized class/i.test(simple))return prefix+'The requested class was not recognized. '+simple+'\n';
      // Bare numbers cannot be attributed safely in this shared buffer.
      return chunk;
    }).join('');
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={friendly,value};else window.ModernAdmin.consoleFormat={friendly,value};
})();
