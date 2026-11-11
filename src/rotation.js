/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  "use strict";
  const M=window.ModernAdmin;
  function enhance(form) {
    const selects=[...form.querySelectorAll('select[multiple]')];
    if(selects.length!==2)return;
    let drag=null;
    const views=new Map();
    const note=M.panels.el("p","Click to select. Ctrl/Cmd-click toggles; Shift-click selects a range. Drag selected maps across lists, or within the rotation to shift them as a group. Non-adjacent maps keep their spacing when reordered. Keyboard: arrows, Shift+arrows, Space and Ctrl/Cmd+A; then use the action buttons.","field-note");
    form.append(note);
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
  M.rotation={enhance};
})();
