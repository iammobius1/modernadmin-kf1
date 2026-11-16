// SPDX-License-Identifier: GPL-3.0-only
// Optional offline research tool. Input is a local script-audit-private.json from
// the reference scan, NOT a build dependency. Export factual metadata, never bodies.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function audit(input,catalog){
  const result={};
  for(const row of catalog.records.filter(r=>r[1].startsWith('Script:'))){
    const cls=row[1].slice(8),name=row[0].split(' ')[0];
    const bodies=input.execs.filter(e=>e.class===cls&&e.name===name);
    if(!bodies.length)throw Error('Missing body: '+row[1]+' '+row[0]);
    const facts=bodies.map(e=>{
      // Ignore quoted strings when detecting writes/calls; keep literal console
      // dispatches separately. These are bounded body facts, not a callgraph proof.
      const code=e.body.replace(/"(?:\\.|[^"\\])*"|'[^']*'/g,'""');
      const calls=[...new Set([...code.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)].map(m=>m[1]).filter(n=>!['if','for','while','switch','foreach'].includes(n.toLowerCase())))].sort();
      const writes=[...new Set([...code.matchAll(/\b([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)\s*(?:\+=|-=|\*=|\/=|=(?!=))/g)].map(m=>m[1]))].sort();
      const consoleLiterals=[...e.body.matchAll(/ConsoleCommand\s*\(\s*"([^"\r\n]*)"/gi)].map(m=>m[1]);
      return {bodyHash:crypto.createHash('sha256').update(e.body).digest('hex'),empty:!code.replace(/[{}\s]/g,''),calls,writes,
        cheatWrite:/\bbUsedCheats\s*=/i.test(code),standaloneMention:/\bNM_Standalone\b/i.test(code),debugGate:/\bRODebugMode\s*\(/i.test(code),cheatGate:/\bareCheatsEnabled\s*\(/i.test(code),
        consoleLiterals,consoleDispatch:/\bConsoleCommand\s*\(/i.test(code),superCalls:[...code.matchAll(/\bsuper\.(\w+)\s*\(/gi)].map(m=>m[1])};
    });
    result[row[1]+'|'+row[0]]={source:row[4],variants:facts};
  }
  return result;
}
if(require.main===module){
  if(!process.argv[2])throw Error('Usage: node tools/audit-command-bodies.cjs /path/to/script-audit-private.json');
  const facts=audit(JSON.parse(fs.readFileSync(process.argv[2],'utf8')),require('../src/command-data.js'));
  fs.writeFileSync(path.join(__dirname,'../src/command-body-facts.json'),JSON.stringify(facts,null,2)+'\n');
  console.log('Exported '+Object.keys(facts).length+' script body assessments (no source bodies).');
}
module.exports={audit};
