/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
  const M=window.ModernAdmin,$=M.$;let data=null,limit=20;
  function insert(command,description){$('console-mode').value='command';$('console-mode').dispatchEvent(new Event('change'));$('console-input').value=command;$('command-help').textContent=description;$('console-input').focus();}
  function node(tag,text){const e=document.createElement(tag);if(text)e.textContent=text;return e;}
  function render(){
    if(!data)return;
    const query=$('catalog-search').value.toLowerCase().trim(),scope=$('catalog-scope').value,execution=$('catalog-execution').value,meaning=$('catalog-meaning').value;
    const matches=data.records.filter(r=>(scope==='all'||scope==='operator'&&r.insertable||scope===r.use.code)&&(execution==='all'||execution===r.execution.code)&&(meaning==='all'||meaning===r.meaning.code)&&(!query||JSON.stringify(r).toLowerCase().includes(query)));
    $('catalog-count').textContent=matches.length+' matching entries; showing '+Math.min(limit,matches.length)+'. Research results are not automatically operator tools.';
    $('catalog-results').replaceChildren(...matches.slice(0,limit).map(r=>{
      const row=node('tr'),command=node('td');command.append(node('code',r.command),node('small',r.context));
      const purpose=node('td');purpose.append(node('strong',r.use.text),node('p',r.use.reason));
      const evidence=node('td'),list=node('dl');
      for(const [label,text] of [['Execution',r.execution.text],['Meaning',r.meaning.text],['Tested conditions',r.conditions],['Effects / safety',r.effects.text]])list.append(node('dt',label),node('dd',text));
      evidence.append(list);
      const more=node('details'),summary=node('summary','Source and limits');more.append(summary,node('p',r.description),node('p',r.eligibility));
      if(r.source.startsWith('native/'))more.append(node('p','Inspected binary: '+r.source));
      else{const link=node('a','Published implementation');link.href='https://github.com/InsultingPros/KillingFloor/blob/main/'+r.source;link.target='_blank';link.rel='noopener noreferrer';more.append(link);}
      evidence.append(more);const action=node('td');
      if(r.insertable){const b=node('button','Insert');b.type='button';b.title='Copy this operator command to the input; does not execute it. Read its effects before sending.';b.addEventListener('click',()=>insert(r.command,r.use.reason+' '+r.effects.text));action.append(b);}else action.textContent='Research only';
      row.append(command,purpose,evidence,action);return row;
    }));
    $('catalog-more').hidden=limit>=matches.length;
  }
  for(const id of ['catalog-search','catalog-scope','catalog-execution','catalog-meaning'])$(id).addEventListener(id==='catalog-search'?'input':'change',()=>{limit=20;render();});
  $('catalog-more').addEventListener('click',()=>{limit+=20;render();});
  function classOptions(){if(!data)return;const q=$('query-class').value.toLowerCase();$('query-classes').replaceChildren(...data.classes.filter(c=>c.toLowerCase().includes(q)).slice(0,60).map(c=>new Option(c,c)));}
  function propertyOptions(){if(!data)return;const cls=$('query-class').value.toLowerCase(),properties=new Set(data.records.filter(r=>r.responseRead&&/^get(?:all)? /i.test(r.command)&&r.command.split(' ')[1].toLowerCase()===cls).map(r=>r.command.split(' ').at(-1)));$('query-properties').replaceChildren(...[...properties].sort().map(p=>new Option(p,p)));}
  $('query-class').addEventListener('input',()=>{classOptions();propertyOptions();});
  $('build-query').addEventListener('click',()=>{const cls=$('query-class').value.trim(),property=$('query-property').value.trim();if(!/^[A-Za-z_]\w*\.[A-Za-z_]\w*$/.test(cls)||!/^\w+$/.test(property)){M.notice('Use Package.Class and one property name. Query construction accepts no command separators or extra arguments.',true);return;}insert($('query-kind').value+' '+cls+' '+property,'Research query, not a promoted operator tool. Reachability, meaning and runtime cost may be unknown; class defaults are not necessarily live values.');});
  M.loadCommandData().then(value=>{data=value;M.commandData=value;$('catalog-summary').textContent='Command catalog and research ('+value.records.length+' entries)';render();classOptions();propertyOptions();}).catch(error=>{$('catalog-count').textContent=error.message;});
})();
