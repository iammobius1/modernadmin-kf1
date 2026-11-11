// SPDX-License-Identifier: GPL-3.0-only
const { test } = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const { install, restore } = require('../../tools/install.cjs');
const { build, root, hash } = require('../../tools/build.cjs');
build();
function fixture(t) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'modernadmin-test-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const web = path.join(temp, 'game', 'Web'), target = path.join(web, 'ServerAdmin/rootframe.htm');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const original = Buffer.from('<html><frameset>synthetic</frameset></html>'); fs.writeFileSync(target, original);
  for (const [name, data] of Object.entries({ 'current_game.htm': '<%MapSelect%><%MapButton%>', 'current_console.htm': '<%LogURI%>', 'current_console_log.htm': '<%LogText%>' })) fs.writeFileSync(path.join(web, 'ServerAdmin', name), data);
  const options = { webRoot: web, backup: path.join(temp, 'backup'), dist: path.join(root, 'dist') };
  return { temp, web, target, original, options };
}
test('dry run does not create backup or change files', t => {
  const f = fixture(t); install(f.options); assert.equal(fs.existsSync(f.options.backup), false); assert.deepEqual(fs.readFileSync(f.target), f.original);
});
test('install and restore preserve exact bytes and unrelated files', t => {
  const f = fixture(t), sentinel = path.join(f.web, 'keep'); fs.writeFileSync(sentinel, 'untouched');
  const p = install(f.options, true); assert.equal(hash(fs.readFileSync(f.target)), p.installed_sha256);
  restore(f.options, true); assert.deepEqual(fs.readFileSync(f.target), f.original); assert.equal(fs.readFileSync(sentinel, 'utf8'), 'untouched');
  assert.equal(restore(f.options, true).operation, 'already-restored');
});
test('restore plan does not modify installed template', t => {
  const f = fixture(t); install(f.options, true); const before = fs.readFileSync(f.target); restore(f.options); assert.deepEqual(fs.readFileSync(f.target), before);
});
test('backup reuse refused', t => { const f = fixture(t); install(f.options, true); assert.throws(() => install(f.options, true), /already exists/); });
test('externally edited template refused on restore', t => { const f = fixture(t); install(f.options, true); fs.writeFileSync(f.target, 'manual edit'); assert.throws(() => restore(f.options, true), /externally/); });
test('corrupt backup refused', t => { const f = fixture(t); install(f.options, true); fs.writeFileSync(path.join(f.options.backup, 'original.bin'), 'corrupt'); assert.throws(() => restore(f.options, true), /checksum/); });
test('backup inside Web refused', t => { const f = fixture(t); assert.throws(() => install({ ...f.options, backup: path.join(f.web, 'backup') }, true), /separate/); });
test('restore to different installation refused', t => { const f = fixture(t); install(f.options, true); assert.throws(() => restore({ ...f.options, webRoot: path.join(f.temp, 'other') }, true), /different/); });
test('offline overlay leaves lower unchanged and restore reveals original', t => {
  const f = fixture(t), upper = path.join(f.temp, 'upper/Web'), o = { ...f.options, webRoot: upper, baseWebRoot: f.web };
  install(o, true); assert.deepEqual(fs.readFileSync(f.target), f.original); restore(o, true); assert.equal(fs.existsSync(path.join(upper, 'ServerAdmin/rootframe.htm')), false);
});
test('changed lower refused on overlay restore', t => {
  const f = fixture(t), o = { ...f.options, webRoot: path.join(f.temp, 'upper/Web'), baseWebRoot: f.web };
  install(o, true); fs.writeFileSync(f.target, 'updated lower'); assert.throws(() => restore(o, true), /base changed/);
});
test('overlapping overlay paths refused', t => { const f = fixture(t); assert.throws(() => install({ ...f.options, webRoot: path.join(f.web, 'upper'), baseWebRoot: f.web }), /separate/); });
test('unknown template fails before any backup/write', t => { const f = fixture(t); fs.writeFileSync(f.target, 'unknown'); assert.throws(() => install(f.options, true), /Unrecognized/); assert.equal(fs.existsSync(f.options.backup), false); });
test('missing handler marker refused', t => { const f = fixture(t); fs.writeFileSync(path.join(f.web, 'ServerAdmin/current_game.htm'), 'custom'); assert.throws(() => install(f.options, true), /Unsupported/); });
test('corrupt build manifest refused before write', t => {
  const f = fixture(t), dist = path.join(f.temp, 'dist'); fs.cpSync(f.options.dist, dist, { recursive: true }); fs.appendFileSync(path.join(dist, 'ServerAdmin/rootframe.htm'), 'corruption');
  assert.throws(() => install({ ...f.options, dist }, true), /checksum/);
});
test('upgrades restore in reverse order', t => {
  const f = fixture(t); install(f.options, true); const next = { ...f.options, backup: path.join(f.temp, 'backup2') };
  install(next, true); restore(next, true); restore(f.options, true); assert.deepEqual(fs.readFileSync(f.target), f.original);
});
test('Linux ownership and mode preserved', { skip: process.platform === 'win32' }, t => {
  const f = fixture(t); fs.chmodSync(f.target, 0o640); const before = fs.statSync(f.target);
  install(f.options, true); const after = fs.statSync(f.target); assert.equal(after.mode & 0o777, 0o640); assert.equal(after.uid, before.uid); assert.equal(after.gid, before.gid);
  restore(f.options, true); assert.equal(fs.statSync(f.target).mode & 0o777, 0o640);
});
test('symlink target is refused', { skip: process.platform === 'win32' }, t => {
  const f = fixture(t); const elsewhere = path.join(f.temp, 'elsewhere'); fs.renameSync(f.target, elsewhere); fs.symlinkSync(elsewhere, f.target);
  assert.throws(() => install(f.options, true), /Symbolic/); assert.deepEqual(fs.readFileSync(elsewhere), f.original);
});
