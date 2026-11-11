/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  "use strict";
  const M=window.ModernAdmin, $=M.$;
  const commands=M.commandEvidence.presets.map(entry=>entry.slice());
  let matches=[], index=0, output="", history=[], cursor=0;
  const input=$("console-input"), list=$("command-suggestions");
  function hide(){list.hidden=true;input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant");}
  function choose(i){const c=matches[i];if(!c)return;input.value=c[0];$("command-help").textContent=c[1];hide();input.focus();input.setSelectionRange(input.value.length,input.value.length);}
  function suggest(){
    if($("console-mode").value!=="command"){hide();return;}
    const q=input.value.toLowerCase();matches=commands.filter(c=>c[0].toLowerCase().startsWith(q));matches.push(...commands.filter(c=>!matches.includes(c)&&(c[0]+" "+c[1]).toLowerCase().includes(q)));matches=matches.slice(0,8);index=0;render();
  }
  function render(){
    list.replaceChildren(...matches.map((c,i)=>{const node=document.createElement("div");node.className="suggestion";node.id="suggestion-"+i;node.setAttribute("role","option");node.setAttribute("aria-selected",String(i===index));const code=document.createElement("code"),desc=document.createElement("small");code.textContent=c[0];desc.textContent=c[1];node.append(code,desc);node.addEventListener("mousedown",e=>e.preventDefault());node.addEventListener("click",()=>choose(i));return node;}));
    list.hidden=!matches.length;input.setAttribute("aria-expanded",String(!!matches.length));if(matches.length)input.setAttribute("aria-activedescendant","suggestion-"+index);
  }
  $("command-preset").append(...commands.map((c,i)=>new Option(c[0]+" - "+c[1],String(i))));
  $("command-preset").addEventListener("change",()=>{const value=$("command-preset").value;if(value==="")return;matches=[commands[Number(value)]];choose(0);$("command-preset").value="";});
  const storageKey='modernadmin:console:'+M.base.pathname;
  function syncMode(){$("command-library").hidden=$("console-mode").value!=="command";}
  try{const saved=JSON.parse(localStorage.getItem(storageKey));if(['chat','command'].includes(saved?.mode))$("console-mode").value=saved.mode;if(['all','chat','replies'].includes(saved?.output))$("console-output-mode").value=saved.output;}catch{}
  try{const saved=JSON.parse(localStorage.getItem(storageKey));if(['raw','readable'].includes(saved?.format))$('console-format').value=saved.format;}catch{}
  function save(){try{localStorage.setItem(storageKey,JSON.stringify({mode:$("console-mode").value,output:$("console-output-mode").value,format:$('console-format').value}));}catch{}}
  $("console-mode").addEventListener("change",()=>{syncMode();hide();save();});
  window.addEventListener('pageshow',syncMode);syncMode();
  input.addEventListener("input",suggest);input.addEventListener("focus",()=>{syncMode();suggest();});
  input.addEventListener("blur",hide);
  input.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();hide();return;}
    if(e.key==='ArrowUp'&&!input.value&&history.length&&$("console-mode").value==='command'){e.preventDefault();hide();cursor=history.length-1;input.value=history[cursor];return;}
    if(!list.hidden&&matches.length){
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();index=(index+(e.key==="ArrowDown"?1:-1)+matches.length)%matches.length;render();}
      else if(e.key==="Tab"){e.preventDefault();choose(index);}
    }else if($("console-mode").value==="command"&&(e.key==="ArrowUp"||e.key==="ArrowDown")){
      e.preventDefault();cursor=Math.max(0,Math.min(history.length,cursor+(e.key==="ArrowUp"?-1:1)));input.value=history[cursor]||"";
    }
  });
  function renderOutput(){const q=$("console-filter").value.toLowerCase(),mode=$("console-output-mode").value;
    const chunks=output.split(/(?=>\s*[^\n:]+:)/);const visible=chunks.filter(chunk=>mode==='all'||(mode==='replies')===/^>\s*WebAdmin:/.test(chunk.trim())).join('');
    const formatted=$('console-format').value==='readable'?M.consoleFormat.friendly(visible):visible;
    $("console-output").textContent=q?formatted.split("\n").filter(line=>line.toLowerCase().includes(q)).join("\n"):formatted;
  }
  $("console-filter").addEventListener("input",renderOutput);
  $("console-output-mode").addEventListener('change',()=>{save();renderOutput();});
  $('console-format').addEventListener('change',()=>{save();renderOutput();});
  M.consoleUI={syncMode,addCommands(entries){for(const c of entries)if(!commands.some(e=>e[0].toLowerCase()===c[0].toLowerCase())){$('command-preset').append(new Option(c[0]+' - '+c[1],String(commands.length)));commands.push(c);}},setOutput(text){output=text;renderOutput();},sent(text,chat){hide();if(!chat){history.push(text);history=history.slice(-50);cursor=history.length;}},commands};
})();
