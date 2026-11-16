// SPDX-License-Identifier: GPL-3.0-only
const {test}=require('node:test'),assert=require('node:assert/strict');
const data=require('../../src/command-data.js');
const evidence=require('../../src/command-evidence.js'),catalog=evidence.enrich(data);

test('response success does not imply meaning, live-player evidence or operator promotion',()=>{
 const row=catalog.records.find(r=>r.command==='getall ROEngine.KFSteamStatsAndAchievements bUsedCheats');
 assert.equal(row.execution.code,'response');assert.equal(row.meaning.code,'source');assert.match(row.conditions,/ONLY class defaults/);assert.equal(row.use.code,'readout');assert.equal(row.insertable,true);assert.match(row.meaning.text,/False does not inspect GKilledChild/);assert.match(row.eligibility,/do not prove/);
});
test('operator controls and readouts are explicit and preserve the complete research inventory',()=>{
 assert.equal(catalog.records.length,1378);
 const promoted=catalog.records.filter(r=>r.insertable);assert.ok(promoted.length>400);
 for(const r of promoted)assert.ok(evidence.categories[r.disposition.category].commands.some(([c])=>c.toLowerCase()===r.disposition.canonical.toLowerCase()),r.command);
 const read=promoted.find(r=>r.command==='getall KFMod.KFGameReplicationInfo MaxMonsters');assert.equal(read.meaning.code,'source');assert.equal(read.effects.code,'read');
 const control=catalog.records.find(r=>r.command.endsWith('ET_TwistedChristmas'));assert.equal(control.execution.code,'lifecycle');assert.match(control.conditions,/Reboot persistence.*not verified/);assert.match(control.effects.text,/Perk progression not tested/);assert.equal(control.progression.code,'process');
 assert.equal(catalog.records.find(r=>r.command.endsWith('ET_SummerSideshow')).disposition.category,'experimental');
});
test('unsafe and expensive commands remain excluded even when parsing or execution is proven',()=>{
 const dump=catalog.records.find(r=>r.command==='obj classes');assert.equal(dump.execution.code,'response');assert.equal(dump.effects.code,'cost');assert.equal(dump.use.code,'excluded');
 const cheat=catalog.records.find(r=>r.command==='KillZeds');assert.equal(cheat.use.code,'experimental');assert.match(cheat.effects.text,/cheats-used/);
 assert.throws(()=>evidence.classify(['newcmd','Native: Something','unknown','Reference only; inspect context','native/123',0]),/No product decision/);
});
test('complete research catalog retains excluded and context-dependent evidence',()=>{assert.equal(data.meta.scriptFiles,3763);assert.ok(data.records.length>1300);assert.ok(data.records.some(r=>r[0]==='EnableCheats'&&r[3].includes('Excluded')&&!r[5]));assert.ok(data.records.some(r=>r[0]==='memstat'&&r[3].includes('Unavailable')&&!r[5]));assert.ok(data.records.some(r=>r[0]==='obj classes'&&r[3].includes('large output')&&!r[5]));});
test('automatic insertion is restricted to the reviewed read vocabulary',()=>{const allowed=/^(?:get(?:all)?\s+[\w.]+\s+\w+|getmaxtickrate|getcurrenttickrate|namecount|obj hash|obj list class=KFGameType)$/i;for(const row of data.records.filter(r=>r[5]))assert.match(row[0],allowed);assert.ok(data.records.filter(r=>r[5]).length>700);});

test('configuration lifecycle keeps defaults, effective values and absent handlers distinct',()=>{
 const capacity=catalog.records.find(r=>r.command==='set KFMod.KFGameType MaxPlayers <value>');assert.equal(capacity.execution.code,'lifecycle');assert.match(capacity.conditions,/overrode it to six/);
 const vote=catalog.records.find(r=>r.command==='getall xVoting.xVotingHandler bMapVote');assert.match(vote.conditions,/defaults only/);assert.equal(vote.use.code,'readout');
 const pause=catalog.records.find(r=>r.command==='pause');assert.match(pause.meaning.text,/bAdminCanPause=False/);
 const sockets=catalog.records.find(r=>r.command==='SOCKETS');assert.equal(sockets.execution.code,'response');assert.equal(sockets.disposition.category,'experimental');
 const spectator=catalog.records.filter(r=>r.context==='Properties: XWebAdmin.UTServerAdminSpectator');assert.equal(spectator.length,226);assert.deepEqual(spectator.filter(r=>r.insertable).map(r=>r.command.split(' ').at(-1)).sort(),['LastMsg','NextMsg','ReceivedMsgMax','bClientMessages','bIsPlayer','bTeamMessages'].sort());
 for(const name of ['PlayerList','ListPlayers','InfoQuery','GetWeaponStats','GETPING','GETLOSS'])for(const r of catalog.records.filter(r=>r.command===name)){assert.equal(r.execution.code,'unconfirmed');assert.equal(r.insertable,false);}
});
