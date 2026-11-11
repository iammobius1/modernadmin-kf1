// SPDX-License-Identifier: GPL-3.0-only
// Synthetic fixture only: no proxy, remote credentials or real game connections.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { root } = require('./build.cjs');
const maps = ['KF-WestLondon', 'KF-BioticsLab', 'KF-Farm', 'KF-Offices', 'KF-Foundry'];
const themes = { ET_None: 'KFMonstersCollection', ET_SummerSideshow: 'KFMonstersSummer', ET_HillbillyHorror: 'KFMonstersHalloween', ET_TwistedChristmas: 'KFMonstersXmas' };
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const page = content => `<!doctype html><html><head><meta charset="utf-8"></head><body>${content}</body></html>`;
const field = (name, value = '', type = 'text') => `<input type="${type}" name="${name}" value="${esc(value)}">`;
const button = (name, value) => `<input type="submit" name="${name}" value="${esc(value)}">`;
const form = (route, fields) => `<form action="${route}" method="post">${fields}</form>`;
const select = (name, values, multi = false) => `<select name="${name}" ${multi ? 'multiple size="5"' : ''}>${values.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select>`;
const fresh = () => ({ map: maps[0], rotation:maps.slice(0,2), gameType:'KFmod.KFGameType', theme: 'ET_None', active: themes.ET_None, log: [], writes: [], reads: [], denied: false, unsupported: false, players: 2, roster:null });
let state = fresh();
function nativeFixture(route, query) {
  if (route === 'current_players') return form(route, '<h3>Connected players</h3><table><tr><th>Player</th><th>Score</th><th>Ping</th><th>IP</th><th>Kick</th><th>Ban</th></tr>'+(state.roster||[{name:'Demo Medic',score:1200,ping:40}]).map(p=>'<tr><td>'+esc(p.name)+'</td><td>'+(p.score??0)+'</td><td>'+(p.ping??40)+'</td><td>192.0.2.99</td><td>'+field('kick','17','checkbox')+'</td><td>'+field('ban','17','checkbox')+'</td></tr>').join('')+'</table>' + field('MinPlayers', '0') + button('SetMinPlayers', 'Set') + button('Refresh', 'Refresh') + button('kickban', 'Apply kick / ban'));
  if (route === 'current_mutators') return '<p>Selected mutators may affect perk progression. Applies with a level restart.</p>' + form(route, '<table><tr><td>'+field('mutators', 'Example.Whitelisted', 'checkbox') + 'Example mutator</td><td>Independent example.</td></tr><tr><td>'+field('Loadout','None','radio')+'None</td><td>No loadout override.</td></tr><tr><td>'+field('Loadout','Example.A','radio')+'Loadout A</td><td>First exclusive selection.</td></tr><tr><td>'+field('Loadout','Example.B','radio')+'Loadout B</td><td>Second exclusive selection.</td></tr></table>' + button('setmutes', 'Set selected mutators'));
  if (route === 'current_bots') return form(route, select('botaction', ['Add', 'Remove']) + field('addnum', '1') + button('addbotnum', 'Accept') + field('bot', 'DemoBot', 'checkbox') + button('selectbots', 'Apply selection'));
  if (route === 'defaults_menu') return form('defaultsframe', field('GameType', 'KFmod.KFGameType', 'hidden') + select('GameTypeSelect', ['KFmod.KFGameType']) + button('GameTypeSet', 'Select game')) + ['Maps', 'Game', 'Sandbox', 'Access policies', 'Voting', 'Restart level'].map((name, i) => `<a href="defaultsframe?Page=${['defaults_maps', 'defaults_rules&Filter=Game', 'defaults_rules&Filter=Sandbox', 'defaults_ippolicy', 'defaults_votinggameconfig', 'defaults_restart'][i]}&GameType=KFmod.KFGameType">${name}</a>`).join(' ');
  if (route === 'defaults_maps') return '<p>Save your map list, then use it for the server rotation.</p>' + form(route, field('GameType', 'KFmod.KFGameType', 'hidden') + field('Session', 'fixture-session', 'hidden') + field('ListName', 'Default rotation') + select('MapListNum', ['0', '1']) + button('View', 'Load') + button('Save', 'Save') + button('Use', 'Use') + button('New', 'New') + button('Delete', 'Delete') + '<h3>Available maps</h3>' + select('ExcludeMapsSelect', maps.filter(m=>!state.rotation.includes(m)), true) + button('MoveMap', ' > ') + button('MoveMap', '>>') + '<h3>In rotation</h3>' + select('IncludeMapsSelect', state.rotation, true) + button('MoveMap', ' < ') + button('MoveMap', '<<') + field('MoveMapCount', '1') + button('MoveMap', 'Up') + button('MoveMap', 'Down'));
  if (route === 'defaults_rules') return '<h3>Game settings</h3><p>Setting GameLength to Custom turns off perk progression.</p>' + form(route, field('GameType', 'KFmod.KFGameType', 'hidden') + field('Filter', query.get('Filter') || 'Game', 'hidden') + '<table><tr><td>Server name</td><td>' + field('ServerName', 'Community Killing Floor') + '</td></tr><tr><td>Game password</td><td>' + field('GamePassword', 'synthetic-secret') + '</td></tr><tr><td>Difficulty</td><td>' + select('GameDifficulty', ['4', '5', '7']) + '</td></tr></table><label>Friendly fire' + field('FriendlyFire', 'True', 'checkbox') + '</label><textarea name="WelcomeMessage">Synthetic message</textarea><input name="LockedField" disabled value="do-not-send">' + button('Save', 'Save settings') + '<input type="reset" value="Reset">');
  if (route === 'defaults_ippolicy') return form(route, field('IpNo', '0', 'hidden') + select('AcceptDeny', ['ACCEPT', 'DENY']) + field('IPMask', '192.0.2.*') + button('Update', 'Update policy') + button('Delete', 'Delete policy'));
  if (route === 'defaults_votinggameconfig') return '<h3>Voting configurations</h3><table><tr><th>Name</th><th>Mutators</th><th>Actions</th></tr><tr><form action="defaults_votinggameconfig" method="post"><td>' + field('GameConfigIndex', '0', 'hidden') + field('GameName', 'Hard') + '</td><td>' + select('Mutators', ['None', 'Example.A', 'Example.B'], true) + '</td><td>' + button('Update', 'Update') + button('Delete', 'Delete') + '</td></form></tr></table>' + form(route, button('New', 'New configuration'));
  if (route === 'admins_menu') return ['admins_home', 'admins_account', 'users_add', 'groups_add', 'users_browse', 'groups_browse'].map(r => `<a href="${r}">${r.replaceAll('_', ' ')}</a>`).join(' ');
  if (route === 'admins_home') return '<h3>Administrators & groups</h3><p>Choose an account or group from the menu.</p>';
  if (route === 'users_browse') return '<table><tr><th>User</th><th>Actions</th></tr><tr><td>DemoAdmin</td><td><a href="users_edit?edit=DemoAdmin">Edit</a> <a href="users_groups?edit=DemoAdmin">Groups</a> <a href="users_mgroups?edit=DemoAdmin">Managed groups</a> <a href="users_browse?delete=DemoAdmin">Delete user</a></td></tr></table>';
  if (route === 'groups_browse') return '<a href="groups_edit?edit=Operators">Edit Operators</a> <a href="groups_browse?delete=Operators">Delete group</a>';
  if (route === 'users_groups' || route === 'users_mgroups') return form(route, field('edit', 'DemoAdmin', 'hidden') + field('Operators', 'True', 'checkbox') + 'Operators' + field('Moderators', 'True', 'checkbox') + 'Moderators' + button('submit', 'Save memberships'));
  if (['admins_account', 'users_add', 'users_edit'].includes(route)) return form(route, field('Username', 'DemoAdmin') + field('Password', 'synthetic-admin-secret') + field('edit', 'DemoAdmin', 'hidden') + '<h3>Privileges</h3>' + field('priv_M', 'True', 'checkbox') + 'Manage games' + field('priv_Mm', 'True', 'checkbox') + 'Change maps' + button(route === 'users_add' ? 'addnew' : 'mod', 'Save administrator'));
  if (['groups_add', 'groups_edit'].includes(route)) return form(route, field('GroupName', 'Operators') + field('GameSec', '50') + field('edit', 'Operators', 'hidden') + field('priv_M', 'True', 'checkbox') + 'Manage games' + button(route === 'groups_add' ? 'addnew' : 'mod', 'Save group'));
  if (/restart/.test(route)) return '<p>Level restart requested.</p>';
  return '<p>Unknown fixture route</p>';
}
const server = http.createServer(async (req, res) => {
  let body = ''; for await (const part of req) { body += part; if (body.length > 65536) { res.writeHead(413).end(); return; } }
  const url = new URL(req.url, 'http://127.0.0.1'), data = new URLSearchParams(body), route = url.pathname.replace('/ServerAdmin/', '');
  const reply = (text, status = 200, type = 'text/html; charset=utf-8') => { res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(text); };
  if (url.pathname.startsWith('/ServerAdmin/') && req.method === 'POST' && req.headers['content-type'] !== 'application/x-www-form-urlencoded') { reply('Legacy UWeb requires the exact form content type', 400); return; }
  if (url.pathname === '/__reset') { state = { ...fresh(), denied: data.get('denied') === '1', unsupported: data.get('unsupported') === '1', friendly: data.get('friendly') === '1' }; reply('Reset'); return; }
  if (url.pathname === '/__state') { reply(JSON.stringify(state), 200, 'application/json'); return; }
  if (url.pathname === '/__players') { state.players = Number(data.get('count')); reply('Updated'); return; }
  if (url.pathname === '/__session') { if(data.has('clock'))state.clock=Number(data.get('clock'));if(data.has('map'))state.map=data.get('map');if(data.has('roster')){state.roster=JSON.parse(data.get('roster'));state.players=state.roster.length;}reply('Updated');return; }
  if (['/', '/ServerAdmin/', '/ServerAdmin/rootframe', '/ServerAdmin/rootframe.htm'].includes(url.pathname)) {
    reply(fs.readFileSync(path.join(root, 'dist/ServerAdmin/rootframe.htm'), 'utf8').replace('<body>', '<body><div class="demo-banner">LOCAL DEMO &middot; Synthetic data. No game server connection.</div>')); return;
  }
  state.reads.push({ route, method: req.method });
  if (req.method === 'POST' && route !== 'current_console' && !data.has('SwitchGameType')) state.writes.push({ route, ...Object.fromEntries([...new Set(data.keys())].map(k => [k, data.getAll(k)])) });
  if (route === 'current_game') {
    if (state.unsupported) { reply('<p>Access denied or unsupported page</p>'); return; }
    if (req.method === 'POST' && !data.has('SwitchGameType')) { if (maps.includes(data.get('MapSelect'))) state.map = data.get('MapSelect');if(data.has('SwitchGameTypeAndMap'))state.gameType=data.get('GameTypeSelect'); state.active = themes[state.theme]; reply('<p>Map changing</p>'); return; }
    const list = maps.map(name => `<option value="${name}" ${name === state.map ? 'selected' : ''}>${name}</option>`).join('');
    const rows = state.roster ? state.roster.map(p=>`<tr><td>${esc(p.name)}</td><td>${p.kills??0}</td><td>0</td><td>${p.deaths??0}</td><td>0</td></tr>`).join('') : Array.from({ length: state.players }, (_, i) => `<tr><td>${i === 0 ? 'Demo Medic' : i === 1 ? state.friendly ? 'Demo Sharpshooter' : '&lt;img src=x onerror=alert(1)&gt;' : 'Demo Player ' + i}</td><td>${142 - i * 8}</td><td>0</td><td>1</td><td>0</td></tr>`).join('');
    const selected=data.get('GameTypeSelect')||state.gameType;
    reply(page(form(route, '<select name="GameTypeSelect">'+['KFmod.KFGameType','Example.OtherGame'].map(g=>`<option value="${g}" ${g===selected?'selected':''}>${g==='KFmod.KFGameType'?'Killing Floor':'Other game'}</option>`).join('')+'</select>' + button('SwitchGameType', 'Switch game type') + `<select name="MapSelect">${list}</select>` + button('SwitchMap', 'Switch') + `<table><tr><td>Player Name</td><td>KILLS</td><td>TEAM KILLS</td><td>DEATHS</td><td>SUICIDES</td></tr>${rows}</table>`))); return;
  }
  if (route === 'current_console' && req.method === 'POST') {
    if (state.denied) { reply('<p>Access denied</p>'); return; }
    const cmd = data.get('SendText') || '';
    if (cmd === 'get KFMod.KFGameType SpecialEventType') state.log.push('WebAdmin: ' + state.theme);
    else if(cmd==='getall KFMod.KFGameReplicationInfo ElapsedTime')state.log.push('WebAdmin: 0) Class KFMod.KFGameReplicationInfo.ElapsedTime = 01) KFGameReplicationInfo '+state.map+'.KFGameReplicationInfo.ElapsedTime = '+(state.clock||0));
    else if (cmd === 'getall KFMod.KFGameType MonsterCollection') state.log.push(`WebAdmin: 0) KFGameType ${state.map}.KFGameType.MonsterCollection = Class'KFMod.${state.active}'`);
    else if (cmd.startsWith('set KFMod.KFGameType SpecialEventType ') && themes[cmd.split(' ').at(-1)]) { state.theme = cmd.split(' ').at(-1); state.writes.push({ SendText: [cmd] }); }
    else if(cmd==='getmaxtickrate'||cmd==='getcurrenttickrate')state.log.push('WebAdmin: '+(cmd==='getmaxtickrate'?'60.000000':'59.500000'));
    else if(/^getall KFMod\.(KFGameType|KFGameReplicationInfo) \w+$/.test(cmd)) {
      const [,cls,prop]=/getall KFMod\.(\w+) (\w+)/.exec(cmd),values={WaveNumber:3,FinalWave:10,MaxMonsters:24,TimeToNextWave:0,bWaveInProgress:'True',ZombiesKilled:15,bTradingDoorsOpen:'False',GameDifficulty:'4.000000'};
      state.log.push('WebAdmin: 0) Class KFMod.'+cls+'.'+prop+' = 01) '+cls+' '+state.map+'.'+cls+'.'+prop+' = '+(values[prop]??0));
    }
    else { state.log.push(cmd.startsWith('say ') ? 'DemoAdmin: ' + cmd.slice(4) : 'WebAdmin: command received'); state.writes.push({ SendText: [cmd] }); }
    reply('<frameset><frame src="current_console_log"><frame src="current_console_send"></frameset>'); return;
  }
  if (route === 'current_console_log') { reply(page(state.log.slice(-25).map(s => '&gt; ' + esc(s) + '<br>').join(''))); return; }
  if (['defaultsframe', 'adminsframe', 'currentframe'].includes(route)) {
    const menu = route.replace('frame', '_menu'), main = data.get('Page') || url.searchParams.get('Page') || ({ defaultsframe: 'defaults_maps', adminsframe: 'admins_home', currentframe: 'current_game' })[route];
    const filter=data.get('Filter')||url.searchParams.get('Filter');
    reply(`<frameset><frame name="index" src="${menu}"><frame name="main" src="${esc(main+(filter?'?Filter='+encodeURIComponent(filter):''))}"></frameset>`); return;
  }
  if(route==='defaults_maps'&&req.method==='POST'){
    const move=(data.get('MoveMap')||'').trim(),selected=data.getAll('IncludeMapsSelect');
    if(move==='>')state.rotation.push(...data.getAll('ExcludeMapsSelect').filter(m=>maps.includes(m)&&!state.rotation.includes(m)).reverse());
    if(move==='>>')state.rotation.push(...maps.filter(m=>!state.rotation.includes(m)).reverse());
    if(move==='<')state.rotation=state.rotation.filter(m=>!selected.includes(m));
    if(move==='<<')state.rotation=[];
    if(move==='Up'||move==='Down'){
      const count=Math.abs(Number(data.get('MoveMapCount'))||0),ordered=state.rotation.filter(m=>selected.includes(m));
      for(const m of move==='Up'?ordered:ordered.reverse()){const i=state.rotation.indexOf(m);state.rotation.splice(i,1);state.rotation.splice(Math.max(0,Math.min(state.rotation.length,i+(move==='Up'?-count:count))),0,m);}
    }
  }
  reply(page(nativeFixture(route, url.searchParams)));
});
const port = Number(process.env.PORT || 8765);
if (require.main === module) server.listen(port, '127.0.0.1', () => console.log(`Synthetic preview: http://127.0.0.1:${port}/ServerAdmin/`));
module.exports = { server };
