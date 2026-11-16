// SPDX-License-Identifier: GPL-3.0-only
const {test}=require('node:test'),assert=require('node:assert/strict');
const evidence=require('../../src/command-evidence.js');

test('every administration shortcut inherits its compatible command and explanation',()=>{
 const c=evidence.categories, shortcuts=c.administration.commands;
 assert.equal(shortcuts.length,27);
 assert.equal(new Set(shortcuts.map(([cmd])=>cmd)).size,shortcuts.length);
 for(const entry of shortcuts)assert.deepEqual(entry,c.compatible.commands.find(([cmd])=>cmd===entry[0]));
 for(const cmd of ['say <message>','pause','getcurrenttickrate','getall KFMod.KFGameType MaxPlayers'])assert.ok(shortcuts.some(([c])=>c===cmd));
 assert.ok(!shortcuts.some(([cmd])=>/^(SET |EXIT|KillZeds|OBJ )/i.test(cmd)));
});
test('compatible suggestions retain reviewed controls and cannot acquire experimental setters',()=>{
 const c=evidence.categories;assert.deepEqual(Object.keys(c),['compatible','experimental','administration']);assert.deepEqual(c.compatible.commands,evidence.presets);
 for(const [cmd] of c.compatible.commands)assert.match(cmd,/^(get(?:all)? |getmaxtickrate$|getcurrenttickrate$|namecount$|crackurl |adminsay |say |pause$)/i);
 const first=new Set(c.compatible.commands.map(c=>c[0].toLowerCase())),second=c.experimental.commands.map(c=>c[0].toLowerCase());assert.equal(new Set(second).size,second.length);assert.ok(second.every(c=>!first.has(c)));
});
test('experimental suggestions use full headless syntax and retain warning-worthy operations',()=>{
 const cmds=evidence.categories.experimental.commands.map(c=>c[0]);assert.equal(cmds.filter(c=>/^set /i.test(c)).length,25);
 for(const c of ['KillZeds','AddBots <count>','SERVERTRAVEL <map>','PROFILESCRIPT START','OBJ GARBAGE','SOCKETS'])assert.ok(cmds.includes(c));
 for(const c of cmds)assert.doesNotMatch(c,/^(GRAPH|STAT|RENDEREMULATE|GSPYLITE|SOUND_REBOOT|MEM|MEMSTAT|PlayerList|GETPING|DEBUG|CRASH|QUIT|RELAUNCH|ResetGame|MyForceAddBot|START|STOP|RESET)( |$)/i);
 for(const [c,d] of evidence.categories.experimental.commands){assert.ok(d.length>20);assert.ok(c.length<=200);}
});
