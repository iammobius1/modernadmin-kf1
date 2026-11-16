// SPDX-License-Identifier: GPL-3.0-only
const {test}=require('node:test'),assert=require('node:assert/strict');
const base=require('../../src/command-data.js'),evidence=require('../../src/command-evidence.js'),p=require('../../src/command-progression.js'),facts=require('../../src/command-body-facts.json');
const rows=evidence.enrich(base).records;
const script=(cls,name)=>rows.find(r=>r.context==='Script: '+cls&&r.command.split(' ')[0]===name);
const native=(handler,name)=>rows.find(r=>r.context==='Native: '+handler&&r.command===name);
test('every original/additional entry has bounded evidence, scope and lifetime; every script has body facts',()=>{
 assert.equal(rows.length,1378);assert.equal(Object.keys(facts).length,434);
 for(const r of rows){assert.ok(p.labels[r.progression.code],r.command);for(const field of ['detail','mechanism','scope','lifetime','basis','limits'])assert.ok(r.progression[field],r.context+' '+r.command+' '+field);assert.ok(r.progression.references.length);assert.notEqual(r.progression.code,'unresolved',r.command);}
 for(const r of rows.filter(r=>r.context.startsWith('Script:'))){assert.ok(r.progression.bodyFacts);for(const hash of r.progression.bodyFacts.hashes)assert.match(hash,/^[0-9a-f]{64}$/);}
 const fire=script('Engine.PlayerController','Fire');assert.ok(fire.progression.bodyFacts.variants>1);
 assert.throws(()=>evidence.classify(['NewCommand','Native: Unknown','New','Reference only','native/unknown',0]),/No product decision/);
});
test('raw SET demotion preserves functional lifecycle evidence and distinguishes reads',()=>{
 const set=rows.filter(r=>/^set /i.test(r.command));assert.equal(set.length,25);
 for(const r of set){assert.equal(r.execution.code,'lifecycle');assert.equal(r.disposition.category,'experimental');assert.equal(r.progression.code,'process');assert.match(r.progression.lifetime,/Map travel does not clear/);}
 for(const name of ['UGameEngine::Exec','UObject::StaticExec'])assert.equal(native(name,'SET').progression.code,'process');
 assert.equal(rows.find(r=>r.command==='getall ROEngine.KFSteamStatsAndAchievements bUsedCheats').progression.code,'read');
 assert.equal(script('Engine.PlayerController','SetName').progression.code,'bounded');
 const input=c=>p.classify([c,'Manual research','','','native/Exec',0]);
 assert.equal(input('SET Engine.GameEngine CacheSizeMegs 32').code,'process');
 assert.equal(input('SET ini:Engine.Engine.GameEngine CacheSizeMegs 32').code,'conditional');
 assert.match(input('SET ini:Engine.Engine.GameEngine CacheSizeMegs 32').lifetime,/Does not clear/);
});
test('dedicated actor writers and standalone-only writers are not conflated',()=>{
 for(const name of ['KillZeds','AddBots','AddNamedBot']){const r=script('KFMod.KFGameType',name);assert.equal(r.progression.code,'actor');assert.match(r.progression.lifetime,/fresh stock stats actor/);}
 assert.match(script('KFMod.KFGameType','AddBots').progression.detail,/clamped zero/);
 for(const name of ['BWEffect','FreeCamera','KillAll'])assert.equal(script('KFMod.KFPlayerController',name).progression.code,'actor');
 for(const name of ['FOV','Mutate','BehindView','ToggleBehindView','SwitchTeam','ChangeTeam']){const r=script('KFMod.KFPlayerController',name);assert.equal(r.progression.code,'conditional');assert.match(r.progression.mechanism,/Standalone-only/);assert.doesNotMatch(r.effects.text,/explicitly writes/);assert.equal(r.insertable,false);}
 assert.match(script('KFMod.KFCheatManager','EnableCheats').progression.detail,/does not run on a dedicated server/);
 assert.equal(script('ROEngine.ROPlayer','BWEffect').progression.code,'bounded');
 assert.equal(script('Engine.CheatManager','FreeCamera').progression.code,'bounded');
 assert.equal(script('Engine.PlayerController','KillAll').progression.code,'conditional');
 assert.equal(script('UnrealGame.DeathMatch','AddBots').progression.code,'conditional');
});
test('delegates, nested tokens, native bookkeeping and read options retain their distinctions',()=>{
 assert.equal(script('Engine.PlayerController','Admin').progression.code,'conditional');
 assert.match(script('KFMod.KFCheatManager','FragZeds').progression.detail,/returns true in multiplayer without writing/);
 assert.match(script('KFMod.KFCheatManager','ToggleZeds').progression.detail,/not raw SET/);
 assert.equal(native('UObject::StaticExec','START').progression.code,'conditional');
 assert.equal(native('UGameEngine::Exec','START').progression.code,'disruptive');
 assert.equal(native('UObject::StaticExec','HIDECLASSES').progression.code,'read');
 assert.match(native('UObject::StaticExec','ISARESET').progression.detail,/No reset\/write/);
 assert.match(native('UGameEngine::Exec','GSPYLITE').progression.detail,/not server discovery/);
 assert.equal(native('UObject::StaticExec','POKE').progression.code,'conditional');
 assert.equal(native('UObject::StaticExec','POKE').disposition.category,'experimental');
 assert.equal(native('UObject::StaticExec','POKE').disposition.canonical,'POKE <class> <object> <property> <value>');
});
test('body exporter does not mistake a quoted flag/command for an executed write',()=>{
 const {audit}=require('../../tools/audit-command-bodies.cjs');
 const result=audit({execs:[{class:'Test.Example',name:'Inspect',body:'{ Log("bUsedCheats = true; ConsoleCommand()"); LocalValue = 3; }'}]}, {records:[['Inspect','Script: Test.Example','','','Test/Example.uc']]});
 const v=result['Script: Test.Example|Inspect'].variants[0];assert.equal(v.cheatWrite,false);assert.equal(v.consoleDispatch,false);assert.deepEqual(v.writes,['LocalValue']);assert.deepEqual(v.calls,['Log']);
});
