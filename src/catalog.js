/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
  const M=window.ModernAdmin,$=M.$;let data=null,limit=40;
  function insert(command,description){$('console-mode').value='command';$('console-mode').dispatchEvent(new Event('change'));$('console-input').value=command;$('command-help').textContent=description;$('console-input').focus();}
  function render(){
    if(!data)return;const q=$('catalog-search').value.toLowerCase().trim(),scope=$('catalog-scope').value;
    const matches=data.records.filter(r=>(scope==='all'||scope==='verified'&&r[5]||scope==='reference'&&!r[5])&&(!q||r.slice(0,5).join(' ').toLowerCase().includes(q)));
    $('catalog-count').textContent=matches.length+' matching entries; showing '+Math.min(limit,matches.length)+'. Reference-only entries are not execution suggestions.';
    $('catalog-results').replaceChildren(...matches.slice(0,limit).map(r=>{const row=document.createElement('tr');for(const value of [r[0],r[1],r[3],r[2]]){const cell=document.createElement('td');cell.textContent=value;row.append(cell);}const action=document.createElement('td');if(r[5]){const b=document.createElement('button');b.type='button';b.textContent='Insert';b.title='Copy this verified read into the command input; does not execute it.';b.addEventListener('click',()=>insert(r[0],r[2]));action.append(b);}else action.textContent='Reference only';row.append(action);return row;}));
    $('catalog-more').hidden=limit>=matches.length;
  }
  $('catalog-search').addEventListener('input',()=>{limit=40;render();});$('catalog-scope').addEventListener('change',()=>{limit=40;render();});$('catalog-more').addEventListener('click',()=>{limit+=40;render();});
  function classOptions(){if(!data)return;const q=$('query-class').value.toLowerCase();$('query-classes').replaceChildren(...data.classes.filter(c=>c.toLowerCase().includes(q)).slice(0,60).map(c=>new Option(c,c)));}
  function propertyOptions(){if(!data)return;const cls=$('query-class').value.toLowerCase(),properties=new Set(data.records.filter(r=>r[5]&&new RegExp('^get(?:all)? '+cls.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' ','i').test(r[0])).map(r=>r[0].split(' ').at(-1)));$('query-properties').replaceChildren(...[...properties].sort().map(p=>new Option(p,p)));}
  $('query-class').addEventListener('input',()=>{classOptions();propertyOptions();});
  $('build-query').addEventListener('click',()=>{const cls=$('query-class').value.trim(),property=$('query-property').value.trim();if(!/^[A-Za-z_]\w*\.[A-Za-z_]\w*$/.test(cls)||!/^\w+$/.test(property)){M.notice('Use Package.Class and one property name. Query construction accepts no command separators or extra arguments.',true);return;}insert($('query-kind').value+' '+cls+' '+property,'Explicit read query. A source-listed class may not be loaded; defaults are not necessarily live values.');});
  M.loadCommandData().then(value=>{data=value;M.commandData=value;M.consoleUI.addCommands(value.records.filter(r=>r[5]).map(r=>[r[0],r[2]+' '+r[3]+'.']));$('catalog-summary').textContent='Browse command research ('+value.records.length+' entries)';render();classOptions();propertyOptions();}).catch(error=>{$('catalog-count').textContent=error.message;});
})();
