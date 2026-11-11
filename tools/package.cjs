// SPDX-License-Identifier: GPL-3.0-only
// Assemble a source-inclusive release directory; GitHub can ZIP the CI artifact.
const fs = require('node:fs'), path = require('node:path');
const { root, build, hash } = require('./build.cjs');
function pack() {
  build();
  const version = JSON.parse(fs.readFileSync(path.join(root, 'package.json'))).version;
  if (!/^[a-z0-9.-]+$/.test(version)) throw Error('Invalid version');
  const destination = path.join(root, 'artifacts', `modernadmin-kf1-${version}`);
  const files = ['README.md', 'LICENSE', 'CHANGELOG.md', 'CONTRIBUTING.md', 'SECURITY.md', 'package.json', 'package-lock.json', 'playwright.config.js', '.gitignore', '.gitattributes'];
  const dirs = { src: ['.html', '.css', '.js'], docs: ['.md', '.png'], tools: ['.cjs'], tests: ['.cjs', '.js'], dist: ['.htm', '.json'] };
  function walk(dir, suffixes) {
    for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      if (entry.isSymbolicLink()) throw Error('Release sources must not be symbolic links');
      const relative = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(relative, suffixes);
      else if (suffixes.includes(path.extname(entry.name))) files.push(relative);
    }
  }
  for (const [dir, suffixes] of Object.entries(dirs)) walk(dir, suffixes);
  // Never merge into an existing release: stale files could become an accidental distribution.
  if (fs.existsSync(destination)) throw Error(`Release directory already exists: ${destination}. Use a new version or move the previous artifact aside.`);
  fs.mkdirSync(destination, { recursive: true });
  const checksums = [];
  for (const file of files.sort()) {
    const bytes = fs.readFileSync(path.join(root, file)), target = path.join(destination, file);
    fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, bytes);
    checksums.push(`${hash(bytes)}  ${file.split(path.sep).join('/')}`);
  }
  fs.writeFileSync(path.join(destination, 'SHA256SUMS'), checksums.join('\n') + '\n');
  console.log(`Assembled ${files.length} files with source and license: ${destination}`);
  return destination;
}
if (require.main === module) pack();
module.exports = { pack };
