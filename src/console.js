/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  "use strict";
  const M=window.ModernAdmin, $=M.$;
  const categories=M.commandEvidence.categories, commands=[], describe=M.commandLabels.describe;
  let matches=[], index=0, output="", history=[], cursor=0;
  const input=$("console-input"), list=$("command-suggestions");
  function hide(){list.hidden=true;input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant");}
  function choose(i){const c=matches[i];if(!c)return;input.value=c[0];showDetail(c);input.focus();hide();input.setSelectionRange(input.value.length,input.value.length);}
  function suggest(){
    if($("console-mode").value!=="command"){hide();return;}
    const q=input.value.toLowerCase();matches=commands.filter(c=>c[0].toLowerCase().startsWith(q));matches.push(...commands.filter(c=>!matches.includes(c)&&searchText(c).includes(q)));matches=matches.slice(0,8);index=0;render();
  }
  function render(){
    list.replaceChildren(...matches.map((c,i)=>{const node=document.createElement("div");node.className="suggestion";node.id="suggestion-"+i;node.setAttribute("role","option");node.setAttribute("aria-selected",String(i===index));node.textContent=describe(c[0]).label;node.title=c[0];node.addEventListener("mousedown",e=>e.preventDefault());node.addEventListener("click",()=>choose(i));return node;}));
    list.hidden=!matches.length;input.setAttribute("aria-expanded",String(!!matches.length));if(matches.length)input.setAttribute("aria-activedescendant","suggestion-"+index);
  }
  const search=$('command-search'), preset=$('command-preset');
  function searchText(c){const text=describe(c[0]);return (text.label+' '+text.summary+' '+c[0]+' '+c[1]).toLowerCase();}
  function showDetail(c){const text=describe(c[0]);$('command-detail').hidden=false;$('command-title').textContent=text.label;$('command-summary').textContent=text.summary;$('command-syntax').textContent=c[0];$('command-notes-text').textContent=c[1]+'\n\nReadable output: '+M.commandLabels.outputPolicy(c[0]).reason;$('command-notes').open=false;}
  function filterPicker(){
    const q=search.value.trim().toLowerCase();
    const choices=commands.map((c,i)=>({c,i,text:describe(c[0])})).filter(({c})=>searchText(c).includes(q));
    preset.replaceChildren(...choices.map(({c,i,text})=>{const option=new Option(text.label,String(i));option.title=c[0];return option;}));preset.selectedIndex=-1;
    $('command-count').textContent=choices.length?choices.length+' commands':'No matching commands';
    $('command-insert').disabled=true;$('command-detail').hidden=true;
  }
  search.addEventListener('input',filterPicker);
  search.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&preset.options.length){e.preventDefault();preset.focus();preset.selectedIndex=0;preset.dispatchEvent(new Event('change'));}});
  preset.addEventListener('change',()=>{const c=commands[Number(preset.value)];$('command-insert').disabled=preset.selectedIndex<0;if(preset.selectedIndex>=0)showDetail(c);});
  function insertPreset(){if(preset.selectedIndex<0)return;matches=[commands[Number(preset.value)]];choose(0);}
  $('command-insert').addEventListener('click',insertPreset);
  preset.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();insertPreset();}});
  $('command-library').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();input.focus();hide();}});
  const storageKey='modernadmin:console:'+M.base.pathname;
  function syncMode(){const commandMode=$("console-mode").value==='command';$("command-library").hidden=!commandMode;input.setAttribute('aria-describedby',commandMode&&$('command-category').value==='experimental'?'command-help experimental-warning':'command-help');}
  function syncCategory(){
    const category=categories[$('command-category').value];commands.splice(0,commands.length,...category.commands.map(c=>c.slice()));
    search.value='';filterPicker();
    $('experimental-warning').hidden=$('command-category').value!=='experimental';
    $('command-help').textContent='Select a command to see its syntax and notes. Selection does not insert or run it. Insert copies it; Send runs it. Tab completes typed commands.';
    hide();syncMode();
  }
  try{const saved=JSON.parse(localStorage.getItem(storageKey));if(['chat','command'].includes(saved?.mode))$("console-mode").value=saved.mode;if(['all','chat','replies'].includes(saved?.output))$("console-output-mode").value=saved.output;}catch{}
  try{const saved=JSON.parse(localStorage.getItem(storageKey));if(['raw','readable'].includes(saved?.format))$('console-format').value=saved.format;}catch{}
  try{const saved=JSON.parse(localStorage.getItem(storageKey));if(['administration','compatible','experimental'].includes(saved?.category))$('command-category').value=saved.category;}catch{}
  function save(){try{localStorage.setItem(storageKey,JSON.stringify({mode:$("console-mode").value,output:$("console-output-mode").value,format:$('console-format').value,category:$('command-category').value}));}catch{}}
  function selectCategory(category){if(!['administration','compatible','experimental'].includes(category))return;$('command-category').value=category;syncCategory();save();}
  $('command-category').addEventListener('change',()=>{syncCategory();save();if(document.activeElement===input)suggest();});
  syncCategory();
  $("console-mode").addEventListener("change",()=>{syncMode();hide();save();});
  window.addEventListener('pageshow',syncMode);syncMode();
  input.addEventListener("input",()=>{$("command-detail").hidden=true;suggest();});input.addEventListener("focus",()=>{syncMode();suggest();});
  input.addEventListener("blur",hide);
  input.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();hide();return;}
    if(e.key==='ArrowUp'&&!input.value&&history.length&&$("console-mode").value==='command'){e.preventDefault();hide();cursor=history.length-1;recall();return;}
    if(!list.hidden&&matches.length){
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();index=(index+(e.key==="ArrowDown"?1:-1)+matches.length)%matches.length;render();list.children[index]?.scrollIntoView({block:"nearest"});}
      else if(e.key==="Tab"){e.preventDefault();choose(index);}
    }else if($("console-mode").value==="command"&&(e.key==="ArrowUp"||e.key==="ArrowDown")){
      e.preventDefault();cursor=Math.max(0,Math.min(history.length,cursor+(e.key==="ArrowUp"?-1:1)));recall();
    }
  });
  function recall(){const item=history[cursor];if(item)selectCategory(item.category);input.value=item?.text||'';const entry=commands.find(c=>c[0]===input.value);if(entry)showDetail(entry);else $('command-detail').hidden=true;}
  function renderOutput(){const q=$("console-filter").value.toLowerCase(),mode=$("console-output-mode").value;
    const chunks=output.split(/(?=>\s*[^\n:]+:)/);const visible=chunks.filter(chunk=>mode==='all'||(mode==='replies')===/^>\s*WebAdmin:/.test(chunk.trim())).join('');
    const formatted=$('console-format').value==='readable'?M.consoleFormat.friendly(visible):visible;
    $("console-output").textContent=q?formatted.split("\n").filter(line=>line.toLowerCase().includes(q)).join("\n"):formatted;
  }
  $("console-filter").addEventListener("input",renderOutput);
  $("console-output-mode").addEventListener('change',()=>{save();renderOutput();});
  $('console-format').addEventListener('change',()=>{save();renderOutput();});
  M.consoleUI={syncMode,selectCategory,setOutput(text){output=text;renderOutput();},sent(text,chat,category=$('command-category').value){hide();if(!chat){history.push({text,category});history=history.slice(-50);cursor=history.length;}},commands};
})();
