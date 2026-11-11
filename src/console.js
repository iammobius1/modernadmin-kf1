/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  "use strict";
  const M=window.ModernAdmin, $=M.$;
  const commands=[
    ["getmaxtickrate","Read the server tick-rate cap."],
    ["getcurrenttickrate","Read the current server tick rate."],
    ["get KFMod.KFGameType SpecialEventType","Read the configured next-map seasonal setting."],
    ["getall KFMod.KFGameType MonsterCollection","Read active monster collections."],
    ["getall KFMod.KFGameReplicationInfo ElapsedTime","Read KF1 elapsed game time; ignore class defaults and inspect the active instance."],
    ["get Engine.GameInfo GameDifficulty","Read the default game difficulty."],
    ["get Engine.GameInfo MaxPlayers","Read the default player limit."],
    ["say ","Broadcast a chat announcement. Add your message."],
    ...Object.entries({ET_None:"regular",ET_SummerSideshow:"Summer",ET_HillbillyHorror:"Halloween",ET_TwistedChristmas:"Christmas"}).map(([v,n])=>["set KFMod.KFGameType SpecialEventType "+v,"Save "+n+" zeds for the next map; does not load a map."])
  ];
  let matches=[], index=0, output="", history=[], cursor=0;
  const input=$("console-input"), list=$("command-suggestions");
  function hide(){list.hidden=true;input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant");}
  function choose(i){const c=matches[i];if(!c)return;input.value=c[0];$("command-help").textContent=c[1];hide();input.focus();input.setSelectionRange(input.value.length,input.value.length);}
  function suggest(){
    if($("console-mode").value!=="command"){hide();return;}
    const q=input.value.toLowerCase();matches=commands.filter(c=>c[0].toLowerCase().startsWith(q)).slice(0,8);index=0;render();
  }
  function render(){
    list.replaceChildren(...matches.map((c,i)=>{const node=document.createElement("div");node.className="suggestion";node.id="suggestion-"+i;node.setAttribute("role","option");node.setAttribute("aria-selected",String(i===index));const code=document.createElement("code"),desc=document.createElement("small");code.textContent=c[0];desc.textContent=c[1];node.append(code,desc);node.addEventListener("mousedown",e=>e.preventDefault());node.addEventListener("click",()=>choose(i));return node;}));
    list.hidden=!matches.length;input.setAttribute("aria-expanded",String(!!matches.length));if(matches.length)input.setAttribute("aria-activedescendant","suggestion-"+index);
  }
  $("command-preset").append(...commands.map((c,i)=>new Option(c[0]+" - "+c[1],String(i))));
  $("command-preset").addEventListener("change",()=>{const value=$("command-preset").value;if(value==="")return;matches=[commands[Number(value)]];choose(0);$("command-preset").value="";});
  $("console-mode").addEventListener("change",()=>{$("command-library").hidden=$("console-mode").value!=="command";hide();});
  input.addEventListener("input",suggest);input.addEventListener("focus",()=>{if(input.value)suggest();});
  input.addEventListener("blur",hide);
  input.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();hide();return;}
    if(!list.hidden&&matches.length){
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();index=(index+(e.key==="ArrowDown"?1:-1)+matches.length)%matches.length;render();}
      else if(e.key==="Tab"){e.preventDefault();choose(index);}
    }else if($("console-mode").value==="command"&&(e.key==="ArrowUp"||e.key==="ArrowDown")){
      e.preventDefault();cursor=Math.max(0,Math.min(history.length,cursor+(e.key==="ArrowUp"?-1:1)));input.value=history[cursor]||"";
    }
  });
  function renderOutput(){const q=$("console-filter").value.toLowerCase();$("console-output").textContent=q?output.split("\n").filter(line=>line.toLowerCase().includes(q)).join("\n"):output;}
  $("console-filter").addEventListener("input",renderOutput);
  M.consoleUI={setOutput(text){output=text;renderOutput();},sent(text,chat){hide();if(!chat){history.push(text);history=history.slice(-50);cursor=history.length;}},commands};
})();
