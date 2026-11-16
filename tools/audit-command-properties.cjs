// SPDX-License-Identifier: GPL-3.0-only
// Optional offline evidence export. No reference scripts or live values are copied.
const fs=require('node:fs'),path=require('node:path');
function scan(root,inventory,catalog){
 const classes=inventory.classes,cache=new Map(),out={};
 function source(c){if(!cache.has(c.source)){const raw=fs.readFileSync(path.join(root,c.source),'utf8');cache.set(c.source,raw.replace(/\/\*[\s\S]*?\*\//g,s=>s.replace(/[^\r\n]/g,' ')).replace(/\/\/[^\r\n]*/g,''));}return cache.get(c.source);}
 function parent(c){return classes.find(x=>x.name===c.parent)||classes.find(x=>x.name===c.name.split('.')[0]+'.'+c.parent)||classes.find(x=>x.name.split('.').at(-1)===c.parent);}
 for(const r of catalog.records.filter(r=>/^get(?:all)? /i.test(r[0]))){
  const [,cls,prop]=r[0].split(' ');let c=classes.find(c=>c.name===cls),chain=[],decl=null;
  while(c&&!chain.includes(c.name)){chain.push(c.name);if(new RegExp('\\b'+prop+'\\b','i').test(source(c).split(/defaultproperties/i)[0])&&c.properties.some(p=>p.name.toLowerCase()===prop.toLowerCase())){decl=c;break;}c=parent(c);}
  // Inventory only indexed scalar declarations; object/enum fields are resolved from the catalog source.
  if(!decl){c=classes.find(c=>c.name===cls);while(c&&!decl){if(new RegExp('\\bvar\\b[^;]*\\b'+prop+'\\b[^;]*;','i').test(source(c)))decl=c;else c=parent(c);}}
  if(!decl)throw Error('Unresolved declaration: '+r[0]);
  const code=source(decl),re=new RegExp('\\bvar\\b[^;]*\\b'+prop+'\\b[^;]*;','i'),m=re.exec(code);
  if(!m)throw Error('Declaration not found: '+r[0]);
  const sites=[];const scope=classes.filter(x=>chain.includes(x.name)||x.name===decl.name||/^(KFMod|KFStoryGame|XWebAdmin)\./.test(x.name));
  for(const x of scope){let fn='declaration';source(x).split(/\r?\n/).forEach((line,i)=>{const match=/\b(?:function|event)\s+(?:\w+\s+)?(\w+)\s*\(/i.exec(line);if(match)fn=match[1];if(/defaultproperties/i.test(line))fn='defaults';if(new RegExp('\\b'+prop+'\\b','i').test(line))sites.push({source:x.source,line:i+1,section:fn});});}
  out[r[0].toLowerCase()]={declaredBy:decl.name,source:decl.source,line:code.slice(0,m.index).split('\n').length,type:decl.properties.find(p=>p.name.toLowerCase()===prop.toLowerCase())?.type||'object/enum',sites};
 }
 return out;
}
if(require.main===module){const [root,inventory]=process.argv.slice(2);if(!inventory)throw Error('Usage: node tools/audit-command-properties.cjs source-root private-inventory.json');const facts=scan(root,JSON.parse(fs.readFileSync(inventory)),require('../src/command-data.js'));fs.writeFileSync(path.join(__dirname,'../src/command-property-facts.json'),JSON.stringify(facts,null,2)+'\n');console.log('Exported '+Object.keys(facts).length+' property records, locations only.');}
module.exports={scan};
