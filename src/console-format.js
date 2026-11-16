/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
  const properties=typeof module!=='undefined'&&module.exports?require('./console-properties.js'):window.ModernAdmin.consoleProperties;
  const difficulty={1:'Beginner',2:'Normal',4:'Hard',5:'Suicidal',7:'Hell on Earth'};
  function label(property,type){
    return properties.find(type,property)?.label||properties.words(property);
  }
  function value(property,raw,type){
    const kind=properties.find(type,property)?.kind;
    if(!kind)return raw;
    const numeric=/^-?\d+(\.\d+)?$/.test(raw)&&Number.isFinite(Number(raw));
    if(kind==='ping'&&/^\d+$/.test(raw)&&Number(raw)<=255){
      const ping=Number(raw);
      return 'approximately '+ping*4+' ms'+(ping===255?' or more':'')+' (raw: '+raw+(ping===255?'; capped':'')+')';
    }
    if(kind==='length'&&/^\d+$/.test(raw))return ({0:'Short',1:'Normal',2:'Long',3:'Custom'}[Number(raw)]||'Unknown')+' ('+raw+')';
    if(kind==='result'&&/^\d+$/.test(raw))return ({0:'No result set',1:'Loss',2:'Win'}[Number(raw)]||'Unknown')+' ('+raw+')';
    if(kind==='boolean'&&/^(True|False)$/i.test(raw))return raw.toLowerCase()==='true'?'Yes':'No';
    if(kind==='difficulty'&&numeric)return Number(raw)+' ('+(difficulty[Number(raw)]||'custom / unknown')+')';
    const events={ET_None:'Regular',ET_SummerSideshow:'Summer',ET_HillbillyHorror:'Halloween',ET_TwistedChristmas:'Christmas'};if(kind==='event'&&Object.hasOwn(events,raw))return events[raw]+' ['+raw+']';
    const collections={KFMonstersCollection:'Regular',KFMonstersSummer:'Summer',KFMonstersHalloween:'Halloween',KFMonstersXmas:'Christmas'};const collection=/^Class'KFMod\.(\w+)'$/.exec(raw);if(kind==='collection'&&collection&&Object.hasOwn(collections,collection[1]))return collections[collection[1]]+' ['+raw+']';
    if(kind==='network'){
      const modes=['NM_Standalone','NM_DedicatedServer','NM_ListenServer','NM_Client'],names=['Standalone','Dedicated server','Listen server','Client'];
      const index=/^\d+$/.test(raw)?Number(raw):modes.indexOf(raw);
      if(index>=0&&index<names.length)return names[index]+' ('+raw+')';
      if(/^\d+$/.test(raw))return 'Unknown ('+raw+')';
    }
    if(kind==='pauser'&&raw==='None')return 'No pause owner (None)';
    if(numeric){
      if(kind==='lobby')return Number(raw)===-1?'Countdown inactive ('+raw+')':raw+' seconds';
      if(kind==='seconds'||kind==='minutes')return raw+' '+kind;
      if(kind==='timestamp')return raw+' seconds on game clock';
      if(kind==='percent')return raw+'%';
      if(kind==='multiplier')return raw+'x';
      if(kind==='ratio'&&Number.isFinite(Number(raw)*100))return raw+'x ('+Number((Number(raw)*100).toPrecision(12))+'%)';
      if(kind==='tick')return raw+' Hz (configured)';
    }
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
      if(matches.length){const leading=body.slice(0,matches[0].index);return prefix+leading+matches.map((m,i)=>{const raw=body.slice(m.index+m[0].length,matches[i+1]?.index??body.length).trim();const type=m[2]==='Class'?m[3]:m[2];return label(m[4],type)+': '+value(m[4],raw,type)+' ['+(m[2]==='Class'?'class default: ':'object: ')+m[3]+']';}).join('\n')+'\n';}
      const simple=body.trim();if(/^Unrecognized property/i.test(simple))return prefix+'This build does not expose the requested property. '+simple+'\n';
      if(/^Unrecognized class/i.test(simple))return prefix+'The requested class was not recognized. '+simple+'\n';
      // Bare numbers cannot be attributed safely in this shared buffer.
      return chunk;
    }).join('');
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={friendly,value};else window.ModernAdmin.consoleFormat={friendly,value};
})();
