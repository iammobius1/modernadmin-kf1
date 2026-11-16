// SPDX-License-Identifier: GPL-3.0-only
const {test}=require('node:test'),assert=require('node:assert/strict');
const evidence=require('../../src/command-evidence.js'),base=require('../../src/command-data.js'),facts=require('../../src/command-property-facts.json');
const rows=evidence.enrich(base).records;
test('complete audit has concrete dispositions, evidence and no residual candidates',()=>{
 assert.equal(rows.length,1378);assert.equal(Object.keys(facts).length,712);
 for(const r of rows){const d=r.disposition;assert.ok(['compatible','experimental','excluded'].includes(d.category));assert.ok(d.basis.length>20,r.command);assert.ok(d.purpose.length>30,r.command);assert.doesNotMatch(d.purpose,/Needs WebAdmin reachability|not a separately justified|No additional operator control approved/);assert.notEqual(r.use.code,'candidate');}
 for(const r of rows.filter(r=>r.context.startsWith('Properties:'))){const f=facts[r.command.toLowerCase()];assert.ok(f.declaredBy);assert.ok(f.line>0);assert.ok(f.sites.length);assert.equal(r.disposition.property.source,f.source);}
 // Every complete offered invocation is represented by at least one catalog decision,
 // including aliases and parser options, rather than an orphan UI-only addition.
 for(const [cat,v]of Object.entries(evidence.categories))for(const [c]of v.commands)assert.ok(rows.some(r=>r.disposition.category===(cat==='administration'?'compatible':cat)&&r.disposition.canonical?.toLowerCase()===c.toLowerCase()),cat+' '+c);
 assert.throws(()=>evidence.classify(['getall KFMod.KFGameType FutureField','Properties: KFMod.KFGameType','','Verified read','KFMod/Classes/KFGameType.uc',1]),/Missing property evidence/);
});
test('canonical insertion preserves receiver context and required arguments',()=>{
 const get=(ctx,c)=>rows.find(r=>r.context===ctx&&r.command===c).disposition;
 assert.equal(get('Native: UObject::StaticExec','START').canonical,'PROFILESCRIPT START');
 assert.equal(get('Native: UGameEngine::Exec','START').canonical,'MAP <map>');
 assert.equal(get('Native: UViewport::Exec','START').category,'excluded');
 assert.equal(get('Native: UGameEngine::Exec','SAVE').canonical,'SUPPRESS <category> SAVE');
 assert.equal(get('Native: UObject::StaticExec','POKE').canonical,'POKE <class> <object> <property> <value>');
 assert.equal(get('Native: UObject::StaticExec','REFS').canonical,'OBJ REFS CLASS=<class> NAME=<object>');
 assert.equal(get('Script: KFMod.KFGameType','DumpZedSquads (int MyKFGameLength)').canonical,'DumpZedSquads <length>');
});
test('actual headless uses are promoted while concrete unavailable or viewport paths are not',()=>{
 for(const c of ['NAMECOUNT','CRACKURL','MAP','EXIT','DUMPCACHE','texstats','DUMPNATIVES'])assert.ok(rows.some(r=>r.command.toLowerCase()===c.toLowerCase()&&r.insertable),c);
 for(const c of ['DEMOPLAY','DEMODUMP','CLOCK','GSPYLITE','MEMSTAT','APP','VFHASH'])for(const r of rows.filter(r=>r.command.toLowerCase()===c.toLowerCase()))assert.equal(r.disposition.category,'excluded',c);
 const score=rows.find(r=>r.command==='getall KFMod.KFPlayerReplicationInfo Score');assert.match(score.meaning.text,/cash balance/);
 const ping=rows.find(r=>r.command==='getall KFMod.KFPlayerReplicationInfo Ping');assert.match(ping.meaning.text,/divided by four/);
 const unused=rows.find(r=>r.command==='getall XWebAdmin.UTServerAdminSpectator bVoiceMessages');assert.match(unused.disposition.purpose,/bodies are empty/);
});
