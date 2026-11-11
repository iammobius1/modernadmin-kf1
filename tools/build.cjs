// SPDX-License-Identifier: GPL-3.0-only
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const hash = data => crypto.createHash('sha256').update(data).digest('hex');
function build() {
  let template = fs.readFileSync(path.join(root, 'src/rootframe.html'), 'utf8').replaceAll('\r\n', '\n');
  for (const [marker, files] of [['/* MODERNADMIN_STYLE */', ['styles.css', 'admin.css']], ['/* MODERNADMIN_SCRIPT */', ['app.js', 'panels.js', 'rotation.js', 'themes.js', 'artwork.js', 'console-format.js', 'command-validation.js', 'command-evidence.js', 'console.js', 'command-data.js', 'catalog.js', 'diagnostics.js', 'history.js', 'admin.js', 'tooltips.js']]]) {
    if (template.split(marker).length !== 2) throw Error('Expected one build marker');
    const text = files.map(name => {
      if(name==='command-data.js'){
        const data=require('../src/command-evidence.js').enrich(require(path.join(root,'src',name)));
        const compressed=require('node:zlib').gzipSync(JSON.stringify(data)).toString('base64');
        return `window.ModernAdmin.loadCommandData = async () => { if(!window.DecompressionStream)throw Error('This browser cannot decode the command catalog. Use a current Firefox or Chromium browser.'); const bytes=Uint8Array.from(atob('${compressed}'), c=>c.charCodeAt(0)); return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json(); };`;
      }
      return fs.readFileSync(path.join(root, 'src', name), 'utf8').replaceAll('\r\n', '\n');
    }).join('\n');
    if (/<\/(script|style)/i.test(text)) throw Error('Unsafe inline closing tag');
    template = template.replace(marker, () => text);
  }
  if (/[^\x00-\x7f]/.test(template) || template.includes('<%')) throw Error('Built shell must be ASCII, without raw server substitutions');
  const version = JSON.parse(fs.readFileSync(path.join(root, 'package.json'))).version;
  fs.mkdirSync(path.join(root, 'dist/ServerAdmin'), { recursive: true });
  fs.writeFileSync(path.join(root, 'dist/ServerAdmin/rootframe.htm'), template);
  fs.writeFileSync(path.join(root, 'dist/manifest.json'), JSON.stringify({ project: 'modernadmin-kf1', version, files: { 'ServerAdmin/rootframe.htm': hash(template) } }, null, 2) + '\n');
  console.log(`Built rootframe.htm (${Buffer.byteLength(template)} bytes)`);
}
if (require.main === module) build();
module.exports = { build, hash, root };
