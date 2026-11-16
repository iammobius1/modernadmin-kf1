// SPDX-License-Identifier: GPL-3.0-only
const {test}=require('node:test'),assert=require('node:assert/strict');
const {empty,validate,identity,reconcile}=require('../../src/section-organization.js');
test('section identities preserve exact Filter and game type without saving incidental secrets',()=>{
  const base='http://localhost:18083/ServerAdmin/';
  const a=identity('#defaultsframe?Filter=Blast%20%26%20damage&GameType=Example.Game&Page=defaults_rules&Password=secret',base);
  assert.deepEqual(JSON.parse(a),['defaultsframe','defaults_rules','Example.Game','Blast & damage']);
  assert.equal(a,identity('#defaultsframe?Page=defaults_rules&GameType=Example.Game&Filter=Blast+%26+damage',base));
  for(const bad of ['https://other.test/ServerAdmin/defaults_rules','../defaults_rules','http://user:pass@localhost:18083/ServerAdmin/defaults_rules'])assert.throws(()=>identity(bad,base));
});
test('reconciliation retains missing sections and puts newly discovered sections in Ungrouped',()=>{
  const saved={...empty(),folders:[{id:'f-1',name:'My plugin',collapsed:true}],sections:[{id:'missing',alias:'Custom name',folder:'f-1'}]};
  const result=reconcile(saved,['new','new']);
  assert.deepEqual(result.sections,[...saved.sections,{id:'new',alias:'',folder:''}]);
  assert.deepEqual(reconcile(result,['missing','new']),result);
  assert.equal(saved.sections.length,1);
});
test('imports reject unsupported versions, dangling groups, duplicates and oversized values',()=>{
  const valid={...empty(),folders:[{id:'f-1',name:'Settings',collapsed:false}],sections:[{id:'a',alias:'',folder:'f-1'}]};
  assert.deepEqual(validate(valid),valid);
  for(const bad of [null,{...valid,version:2},{...valid,folders:[...valid.folders,...valid.folders]},
    {...valid,sections:[...valid.sections,...valid.sections]}, {...valid,sections:[{id:'a',alias:'',folder:'missing'}]},
    {...valid,folders:[{id:'f-1',name:'x'.repeat(81),collapsed:false}]},
    {...valid,sections:Array.from({length:501},(_,i)=>({id:String(i),alias:'',folder:''}))}])assert.throws(()=>validate(bad));
  assert.equal(validate({...valid,extra:'ignored'}).extra,undefined);
});
