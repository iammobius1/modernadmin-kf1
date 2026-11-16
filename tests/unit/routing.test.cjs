// SPDX-License-Identifier: GPL-3.0-only
const {test}=require('node:test'),assert=require('node:assert/strict');
const evidence=require('../../src/command-evidence.js'),routing=require('../../src/command-routing.js');
const rows=evidence.enrich(require('../../src/command-data.js')).records;
const find=(context,name)=>rows.find(r=>r.context===context&&r.command.split(' ')[0].toLowerCase()===name.toLowerCase());
test('every catalog record has a scoped route, consequence and explicit operator decision',()=>{
 assert.equal(rows.length,1378);
 for(const r of rows){assert.notEqual(r.routing.code,'unresolved',r.context+' '+r.command);assert.ok(r.routing.detail);assert.ok(r.routing.progression);assert.ok(r.routing.scope);assert.ok(r.routing.operatorReason);assert.equal(r.insertable,!!r.disposition.canonical&&r.disposition.category!=='excluded');}
 assert.ok(rows.filter(r=>r.routing.operator==='compatible').length>200);
 assert.equal(routing.classify(['Future','Native: NewSubsystem']).code,'unresolved');
});
test('active game override controls routing even when a different declaration is cataloged',()=>{
 for(const cls of ['KFMod.KFGameType','KFMod.KFSPGameType','UnrealGame.DeathMatch']){const r=find('Script: '+cls,'AddBots');assert.match(r.routing.implementation,/KFMod.KFGameType/);assert.match(r.routing.progression,/bUsedCheats/);assert.equal(r.disposition.category,'experimental');assert.equal(r.disposition.canonical,'AddBots <count>');}
 assert.match(find('Script: KFMod.KFGameType','AddBots').routing.detail,/zero is not a safe trial/);
 assert.equal(find('Script: Engine.GameInfo','KillBots').routing.code,'redirect');
 assert.match(find('Script: Engine.GameInfo','KillBots').routing.implementation,/DeathMatch/);
 assert.equal(find('Script: ROEngine.ROTeamGame','ResetGame').routing.code,'noop');
});
test('unreachable cheat body is not mistaken for a WebAdmin progression effect',()=>{
 for(const name of ['BWEffect','FreeCamera','KillAll']){const r=find('Script: KFMod.KFPlayerController',name);assert.equal(r.progression.code,'actor');assert.equal(r.routing.code,'no');assert.match(r.routing.progression,/body is not invoked/);}
 assert.equal(find('Script: KFMod.KFGameType','KillZeds').routing.code,'yes');
 assert.equal(find('Script: Engine.PlayerController','Pause').routing.code,'redirect');
 assert.equal(find('Script: Engine.AdminBase','Map').routing.code,'redirect');
 assert.equal(find('Script: XAdmin.AdminIni','Game').routing.code,'no');
});
test('nested tokens retain different meanings and do not imply standalone commands',()=>{
 assert.equal(find('Native: UObject::StaticExec','START').routing.code,'syntax');
 assert.equal(find('Native: UGameEngine::Exec','START').routing.code,'yes');
 assert.match(find('Native: UGameEngine::Exec','SAVE').routing.detail,/SUPPRESS/);
 assert.equal(find('Native: UEngine::Exec','GAME').routing.code,'syntax');
 assert.equal(find('Native: USystem::Exec','CRASH').routing.code,'no');
 assert.equal(find('Native: USystem::Exec','APP').routing.code,'noop');
});
test('silent replies, no-ops and reachable but ineffective graphics are distinct',()=>{
 assert.equal(find('Native reads','mem').routing.code,'log');
 assert.equal(find('Native: UObject::StaticExec','GTIME').routing.code,'log');
 assert.equal(find('Native: FStatGraph::Exec','GRAPH').routing.code,'yes');
 assert.equal(find('Native: ULevel::Exec','SHOWLINECHECK').routing.code,'noop');
 assert.equal(find('Native: UNetConnection::Exec','GETPING').routing.code,'no');
 assert.match(find('Native: UEngine::Exec','SHIP').routing.detail,/GShowBuildLabel/);
 assert.equal(find('Script: KFMod.KFGameType','DumpZedSquads').progression.code,'conditional');
 assert.match(find('Script: KFMod.KFGameType','DumpZedSquads').routing.progression,/precache/);
});
