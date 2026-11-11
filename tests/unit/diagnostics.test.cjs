// SPDX-License-Identifier: GPL-3.0-only
const {test}=require('node:test'),assert=require('node:assert/strict');
const {fields,parse}=require('../../src/diagnostics.js');
const wave=fields.find(f=>f[3]==='WaveNumber');
test('difficulty labels preserve exact values including custom settings',()=>{const {difficulty}=require('../../src/diagnostics.js');for(const [n,label]of [[1,'Beginner'],[2,'Normal'],[4,'Hard'],[5,'Suicidal'],[7,'Hell on Earth'],[3,'Custom / unknown']])assert.equal(difficulty(n),n+' - '+label);});
test('diagnostics selects current actor and ignores default objects',()=>assert.equal(parse('> WebAdmin: 0) Class KFMod.KFGameReplicationInfo.WaveNumber = 01) KFGameReplicationInfo KF-Farm.KFGameReplicationInfo.WaveNumber = 3',wave,'KF-Farm'),3));
test('diagnostics rejects another map and unsupported properties',()=>{assert.equal(parse('> WebAdmin: KFGameReplicationInfo KF-Farm.KFGameReplicationInfo.WaveNumber = 3',wave,'KF-Other'),null);assert.equal(parse('> WebAdmin: Unrecognized property WaveNumber',wave,'KF-Farm'),null);});
test('diagnostics does not confuse a following result index with the value',()=>assert.equal(parse('> WebAdmin: 0) KFGameReplicationInfo KF-Farm.KFGameReplicationInfo.WaveNumber = 32) Class KFMod.KFGameReplicationInfo.WaveNumber = 0',wave,'KF-Farm'),3));
test('diagnostics never revives an older valid console result',()=>assert.equal(parse('> WebAdmin: KFGameReplicationInfo KF-Farm.KFGameReplicationInfo.WaveNumber = 3\n> WebAdmin: Unrecognized property WaveNumber',wave,'KF-Farm'),null));
test('diagnostics numeric result must fill the entire response',()=>{assert.equal(parse('> WebAdmin: 59.456',fields[1],'KF-Farm'),59.456);assert.equal(parse('> WebAdmin: command 59.456 failed',fields[1],'KF-Farm'),null);});
test('diagnostics boolean results retain false rather than becoming absent',()=>assert.equal(parse('> WebAdmin: 0) KFGameReplicationInfo KF-Farm.KFGameReplicationInfo.bWaveInProgress = False',fields.find(f=>f[3]==='bWaveInProgress'),'KF-Farm'),false));
