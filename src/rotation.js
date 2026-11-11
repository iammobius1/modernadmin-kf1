/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  "use strict";
  const M=window.ModernAdmin;
  const drafts=new WeakMap();
  const order=form=>[...form.querySelectorAll('[name="IncludeMapsSelect"] option')].map(o=>o.value);
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  function stage(form,button) {
    const draft=drafts.get(form);if(!draft)return false;
    if(draft.uncertain){M.notice('An earlier apply was not confirmed. Reload this page and inspect the server rotation before trying again.',true);return true;}
    if(button?.name!=="MoveMap") {
      if(draft.operations.length&&!['Save','Use'].includes(button?.name)){M.notice('Apply or discard the queued rotation edits before loading, creating or deleting a rotation.',true);return true;}
      return false;
    }
    const direction=button.value.trim(), include=form.querySelector('[name="IncludeMapsSelect"]'),exclude=form.querySelector('[name="ExcludeMapsSelect"]');
    const source=['>','>>'].includes(direction)?exclude:include, destination=source===include?exclude:include;
    const selected=[...source.options].filter(o=>!o.disabled&&(['>>','<<'].includes(direction)||o.selected));
    if(!selected.length)return true;
    const count=Math.max(1,Math.min(10000,Number(form.querySelector('[name="MoveMapCount"]')?.value)||1));
    const operation=new URLSearchParams({MoveMap:button.value,MoveMapCount:String(count)});
    for(const o of selected)operation.append(source.name,o.value);
    if(['Up','Down'].includes(direction)) {
      const list=[...source.options], moving=direction==='Down'?[...selected].reverse():selected;
      for(const o of moving){const i=list.indexOf(o),j=Math.max(0,Math.min(list.length-1,i+(direction==='Up'?-count:count)));list.splice(i,1);list.splice(j,0,o);}
      source.replaceChildren(...list);
    } else {destination.append(...(destination===include?[...selected].reverse():selected));if(destination===exclude)destination.replaceChildren(...[...destination.options].sort((a,b)=>a.text.localeCompare(b.text)));}
    draft.operations.push({body:operation,expected:order(form)});
    form.querySelectorAll('.map-listbox,.rotation-draft-note').forEach(n=>n.remove());enhance(form);
    M.admin?.dirtyState(true);return true;
  }
  async function apply(form,body) {
    const draft=drafts.get(form);
    if(draft.uncertain)throw Error('An earlier apply was not confirmed. Reload this page and inspect the server rotation before trying again.');
    const context=new URLSearchParams();for(const input of form.querySelectorAll('input[type=hidden]'))context.append(input.name,input.value);
    for(const name of ['GameType','MapListNum']){const control=form.elements.namedItem(name);if(control)context.set(name,control.value);}
    const route=form.dataset.route;
    const current=await M.request(route+(route.includes('?')?'&':'?')+context);
    if(!equal(order(current),draft.baseline))throw Error('The server rotation changed since it was loaded. Reload and review it before applying this draft.');
    try {
      for(const operation of draft.operations){const data=new URLSearchParams(context);for(const [k,v]of operation.body)data.append(k,v);const result=await M.request(route,data);if(!equal(order(result),operation.expected))throw Error('The server did not confirm the queued map order.');}
      body.delete('IncludeMapsSelect');body.delete('ExcludeMapsSelect');
      if(context.has('MapListNum'))body.set('MapListNum',context.get('MapListNum'));
      const result=await M.request(route,body);
      if(!equal(order(result),order(form)))throw Error('The server did not confirm the saved map order.');
      return result;
    }catch(error){draft.uncertain=true;throw Error(error.message+' Apply stopped; some edits may have reached the server. Reload and inspect before continuing. Nothing was retried.');}
  }
  function enhance(form) {
    const selects=[...form.querySelectorAll('select[multiple]')];
    if(selects.length!==2)return;
    if(!drafts.has(form))drafts.set(form,{baseline:order(form),operations:[],original:selects.map(s=>[...s.options].map(o=>o.cloneNode(true)))});
    const draft=drafts.get(form);
    const listPicker=form.elements.namedItem('MapListNum');if(listPicker)listPicker.disabled=!!draft.operations.length;
    let drag=null;
    const views=new Map();
    const note=M.panels.el("p","Click to select. Ctrl/Cmd-click toggles; Shift-click selects a range. Drag or use arrows to queue edits locally. Apply & save stores them; Apply & use also activates the rotation. Keyboard: arrows, Shift+arrows, Space and Ctrl/Cmd+A.","field-note rotation-draft-note");
    form.append(note);
    for(const name of ['Save','Use']){const b=form.elements.namedItem(name);if(b){if(b.tagName==='INPUT')b.value=name==='Save'?'Apply & save':'Apply & use';else b.textContent=name==='Save'?'Apply & save':'Apply & use';}}
    if(draft.operations.length){const discard=M.panels.el('button','Discard queued edits ('+draft.operations.length+')','secondary rotation-draft-note');discard.type='button';discard.addEventListener('click',()=>{if(M.state.busy)return;if(draft.uncertain){M.notice('Reload and inspect the server rotation first; the earlier apply was not confirmed.',true);return;}selects.forEach((s,i)=>s.replaceChildren(...draft.original[i].map(o=>o.cloneNode(true))));draft.operations=[];form.querySelectorAll('.map-listbox,.rotation-draft-note').forEach(n=>n.remove());enhance(form);M.admin?.dirtyState(true);});form.append(discard);}
    function send(button,count) {
      if(M.state.busy)return;
      const amount=form.querySelector('[name="MoveMapCount"]');
      if(count!==undefined&&amount)amount.value=String(count);
      if(button)form.requestSubmit(button);
    }
    function button(value){return [...form.elements].find(c=>c.name==="MoveMap"&&c.value.trim()===value);}
    for(const select of selects) {
      select.hidden=true;select.tabIndex=-1;
      const box=M.panels.el("div","","map-listbox");box.tabIndex=0;box.setAttribute("role","listbox");box.setAttribute("aria-multiselectable","true");box.setAttribute("aria-label",select.dataset.label);
      let anchor=0,focus=0;
      const options=[...select.options];
      const rows=options.map((option,i)=>{
        const row=M.panels.el("div",option.textContent,"map-option");row.id=form.id+"-"+select.name+"-"+i;row.setAttribute("role","option");
        row.addEventListener("pointerdown",e=>{
          if(e.button!==0||select.disabled||option.disabled||M.state.busy)return;
          e.preventDefault();box.focus({preventScroll:true});focus=i;
          if(!option.selected||e.ctrlKey||e.metaKey||e.shiftKey)choose(i,e);sync();
          drag={select,indices:options.flatMap((o,n)=>o.selected?[n]:[]),x:e.clientX,y:e.clientY,index:i,moved:false,modified:e.ctrlKey||e.metaKey||e.shiftKey};
          box.setPointerCapture(e.pointerId);
        });
        return row;
      });
      function sync(){rows.forEach((r,i)=>r.setAttribute("aria-selected",String(options[i].selected)));if(rows[focus])box.setAttribute("aria-activedescendant",rows[focus].id);}
      function choose(i,e){if(select.disabled||options[i]?.disabled)return;if(e.shiftKey){if(!e.ctrlKey&&!e.metaKey)options.forEach(o=>o.selected=false);for(let n=Math.min(anchor,i);n<=Math.max(anchor,i);n++)if(!options[n].disabled)options[n].selected=true;}else if(e.ctrlKey||e.metaKey){options[i].selected=!options[i].selected;anchor=i;}else{options.forEach((o,n)=>o.selected=n===i);anchor=i;}select.dispatchEvent(new Event("change",{bubbles:true}));}
      function target(e){const node=document.elementFromPoint(e.clientX,e.clientY);for(const [s,v]of views)if(v.box.contains(node)){const row=node.closest('.map-option');return {select:s,index:row?v.rows.indexOf(row):Math.max(0,v.rows.length-1),row,box:v.box};}return null;}
      function clean(){for(const v of views.values())v.rows.forEach(r=>r.classList.remove('drop-target'));}
      box.addEventListener('pointermove',e=>{
        if(!drag)return;
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;
        if(!drag.moved)return;clean();const to=target(e);if(to?.row)to.row.classList.add('drop-target');
        if(to){const rect=to.box.getBoundingClientRect();if(e.clientY>rect.bottom-24)to.box.scrollTop+=20;else if(e.clientY<rect.top+24)to.box.scrollTop-=20;}
      });
      box.addEventListener('pointerup',e=>{
        if(!drag)return;const from=drag,to=target(e);drag=null;clean();box.releasePointerCapture(e.pointerId);
        if(!from.moved){if(!from.modified)choose(from.index,{});sync();return;}
        if(!to||to.select.disabled||M.state.busy)return;
        let operation,count;
        if(from.select!==to.select)operation=button(to.select.name==='IncludeMapsSelect'?'>':'<');
        else if(to.select.name==='IncludeMapsSelect'&&!from.indices.includes(to.index)){const delta=to.index-from.indices[0];if(delta){operation=button(delta<0?'Up':'Down');count=Math.abs(delta);}}
        if(operation)setTimeout(()=>send(operation,count),0);
      });
      box.addEventListener('pointercancel',()=>{drag=null;clean();});
      box.addEventListener('lostpointercapture',()=>{drag=null;clean();});
      box.addEventListener("keydown",e=>{
        if(!options.length||select.disabled)return;
        if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="a"){e.preventDefault();options.forEach(o=>{if(!o.disabled)o.selected=true;});select.dispatchEvent(new Event("change",{bubbles:true}));}
        else if(["ArrowUp","ArrowDown","Home","End"].includes(e.key)){e.preventDefault();focus=e.key==="Home"?0:e.key==="End"?options.length-1:Math.max(0,Math.min(options.length-1,focus+(e.key==="ArrowUp"?-1:1)));if(!e.ctrlKey&&!e.metaKey||e.shiftKey)choose(focus,e);rows[focus].scrollIntoView({block:"nearest"});}
        else if(e.key===" "){e.preventDefault();choose(focus,{ctrlKey:true});}
        sync();
      });
      box.append(...rows);select.after(box);sync();views.set(select,{box,sync,rows});
      select.addEventListener("change",sync);
    }
  }
  M.rotation={enhance,stage,apply,hasDraft:form=>!!drafts.get(form)?.operations.length};
})();
