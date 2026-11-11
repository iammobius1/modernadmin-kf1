// SPDX-License-Identifier: GPL-3.0-only
// Optional local file installer. Manual copy installation needs no Node runtime.
const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');
const { hash, root } = require('./build.cjs');
const relative = 'ServerAdmin/rootframe.htm';
function safe(value) {
  const target = path.resolve(value);
  for (let p = target; ; p = path.dirname(p)) {
    try { if (fs.lstatSync(p).isSymbolicLink()) throw Error(`Symbolic links/junctions are unsupported: ${p}`); }
    catch (e) { if (e.code !== 'ENOENT') throw e; }
    if (p === path.dirname(p)) break;
  }
  return target;
}
function within(a, b) { return a === b || (!path.relative(b, a).startsWith('..' + path.sep) && path.relative(b, a) !== '..' && !path.isAbsolute(path.relative(b, a))); }
function metadata(p) { const s = fs.statSync(p); return { mode: s.mode & 0o777, uid: s.uid, gid: s.gid }; }
function atomic(p, data, mode) {
  safe(p); fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = p + `.modernadmin-${process.pid}-${require('node:crypto').randomUUID()}`;
  try {
    const fd = fs.openSync(tmp, 'wx', 0o600);
    try { fs.writeFileSync(fd, data); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    if (process.platform !== 'win32') {
      const s = fs.statSync(tmp);
      if (s.uid !== mode.uid || s.gid !== mode.gid) fs.chownSync(tmp, mode.uid, mode.gid);
    }
    fs.chmodSync(tmp, mode.mode); fs.renameSync(tmp, p);
  } finally { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); }
}
function prepare({ webRoot, baseWebRoot, backup, dist = path.join(root, 'dist') }) {
  const web = safe(webRoot), base = baseWebRoot ? safe(baseWebRoot) : web, archive = safe(backup);
  if ([web, base].some(p => within(archive, p) || within(p, archive))) throw Error('Backup must be separate from Web directories');
  if (baseWebRoot && (within(web, base) || within(base, web))) throw Error('Overlay and base must be separate');
  if (fs.existsSync(archive)) throw Error('Backup already exists; use a new backup directory');
  const data = fs.readFileSync(safe(path.join(dist, relative)));
  const manifest = JSON.parse(fs.readFileSync(safe(path.join(dist, 'manifest.json'))));
  if (manifest.project !== 'modernadmin-kf1' || Object.keys(manifest.files).length !== 1 || manifest.files[relative] !== hash(data)) throw Error('Build manifest checksum mismatch');
  if (!data.includes('ModernAdmin KF1') || data.includes('<%')) throw Error('Unexpected UI payload');
  const target = safe(path.join(web, relative));
  const effective = fs.existsSync(target) ? target : safe(path.join(base, relative));
  const original = fs.readFileSync(effective);
  if (!/frameset|ModernAdmin KF1/i.test(original.toString())) throw Error('Unrecognized rootframe');
  for (const [name, markers] of Object.entries({ 'current_game.htm': ['<%MapSelect%>', '<%MapButton%>'], 'current_console.htm': ['<%LogURI%>'], 'current_console_log.htm': ['<%LogText%>'] })) {
    let candidate = safe(path.join(web, 'ServerAdmin', name));
    if (!fs.existsSync(candidate)) candidate = safe(path.join(base, 'ServerAdmin', name));
    const text = fs.readFileSync(candidate, 'utf8');
    if (!markers.every(s => text.includes(s))) throw Error(`Unsupported stock template: ${name}`);
  }
  return { data, original, plan: { schema: 1, project: 'modernadmin-kf1', target, base_target: baseWebRoot ? safe(path.join(base, relative)) : null, backup: archive, existed: fs.existsSync(target), original_sha256: hash(original), installed_sha256: hash(data), permissions: metadata(effective), version: manifest.version } };
}
function install(options, apply = false) {
  const { plan, data, original } = prepare(options);
  if (apply) {
    fs.mkdirSync(plan.backup, { recursive: true, mode: 0o700 });
    for (const [name, bytes] of [['original.bin', original], ['manifest.json', JSON.stringify(plan, null, 2) + '\n']]) {
      const fd = fs.openSync(path.join(plan.backup, name), 'wx', 0o600);
      try { fs.writeFileSync(fd, bytes); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    }
    atomic(plan.target, data, plan.permissions);
    if (hash(fs.readFileSync(plan.target)) !== plan.installed_sha256) throw Error('Installed checksum mismatch');
  }
  return { operation: apply ? 'installed' : 'plan', ...plan };
}
function restore({ webRoot, backup }, apply = false) {
  const archive = safe(backup), target = safe(path.join(webRoot, relative));
  const p = JSON.parse(fs.readFileSync(safe(path.join(archive, 'manifest.json'))));
  if (p.project !== 'modernadmin-kf1' || p.schema !== 1 || p.target !== target) throw Error('Backup belongs to a different installation');
  const original = fs.readFileSync(safe(path.join(archive, 'original.bin')));
  if (hash(original) !== p.original_sha256) throw Error('Backup checksum failed');
  if (!p.existed && hash(fs.readFileSync(safe(p.base_target))) !== p.original_sha256) throw Error('Overlay base changed');
  const current = fs.existsSync(target) ? hash(fs.readFileSync(target)) : null;
  if (current === (p.existed ? p.original_sha256 : null)) return { operation: 'already-restored', target };
  if (current !== p.installed_sha256) throw Error('Installed template was changed externally');
  if (apply) { if (p.existed) atomic(target, original, p.permissions); else fs.unlinkSync(target); }
  return { operation: apply ? 'restored' : 'restore-plan', target };
}
if (require.main === module) {
  try {
    const { values: v, positionals: args } = parseArgs({ allowPositionals: true, options: { 'web-root': { type: 'string' }, 'base-web-root': { type: 'string' }, backup: { type: 'string' }, dist: { type: 'string' }, apply: { type: 'boolean' }, 'server-stopped': { type: 'boolean' } } });
    if (!['plan', 'install', 'restore'].includes(args[0]) || !v['web-root'] || !v.backup) throw Error('Usage: node tools/install.cjs plan|install|restore --web-root PATH --backup PATH [--server-stopped] [--apply]');
    if ((args[0] === 'install' || args[0] === 'restore' && v.apply) && !v['server-stopped']) throw Error('Stop the affected game first and supply --server-stopped');
    const options = { webRoot: v['web-root'], baseWebRoot: v['base-web-root'], backup: v.backup, dist: v.dist };
    console.log(JSON.stringify(args[0] === 'restore' ? restore(options, v.apply) : install(options, args[0] === 'install'), null, 2));
  } catch (e) { console.error(`Refused: ${e.message}`); process.exitCode = 1; }
}
module.exports = { install, restore, safe, within };
