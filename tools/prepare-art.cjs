// SPDX-License-Identifier: GPL-3.0-only
// Copies artwork from the owner's existing KF1 installation; no game assets are distributed.
const fs=require('node:fs'),path=require('node:path');
const {safe}=require('./install.cjs');
// Stock UWeb serves GIF/JPEG/BMP, not ICO. Rewrap the installed 32-bit icon
// pixels as a V4 BMP with explicit alpha masks; no resampling or new artwork.
function iconBitmap(data){
  if(data.readUInt16LE(0)!==0||data.readUInt16LE(2)!==1)throw Error('Unsupported icon header');
  for(let i=0;i<data.readUInt16LE(4);i++){
    const entry=6+i*16,offset=data.readUInt32LE(entry+12),size=data.readUInt32LE(entry+8);
    if(offset+size>data.length||size<40)throw Error('Truncated icon');
    const width=data.readInt32LE(offset+4),height=data.readInt32LE(offset+8)/2;
    if(data.readUInt32LE(offset)!==40||data.readUInt16LE(offset+14)!==32||data.readUInt32LE(offset+16)!==0)continue;
    if(width<1||width>256||height<1||height>256||!Number.isInteger(height)||40+width*height*4>size)throw Error('Invalid icon dimensions');
    const bmp=Buffer.alloc(122+width*height*4);bmp.write('BM');bmp.writeUInt32LE(bmp.length,2);bmp.writeUInt32LE(122,10);bmp.writeUInt32LE(108,14);bmp.writeInt32LE(width,18);bmp.writeInt32LE(height,22);bmp.writeUInt16LE(1,26);bmp.writeUInt16LE(32,28);bmp.writeUInt32LE(3,30);bmp.writeUInt32LE(width*height*4,34);
    [0x00ff0000,0x0000ff00,0x000000ff,0xff000000,0x73524742].forEach((value,n)=>bmp.writeUInt32LE(value,54+n*4));
    data.copy(bmp,122,offset+40,offset+40+width*height*4);return bmp;
  }
  throw Error('Expected the installed KF1 32-bit BMP icon');
}
function prepare(gameRoot,webRoot,apply=false){
  const game=safe(gameRoot),web=safe(webRoot||path.join(game,'Web'));
  const files=[['KFIcon.ico','modernadmin-kf-icon.bmp'],['KillingFloorLogo.bmp','modernadmin-kf-cover.bmp']].map(([from,to])=>({source:safe(path.join(game,'Help',from)),target:safe(path.join(web,'images',to))}));
  const bytes=files.map((f,i)=>i===0?iconBitmap(fs.readFileSync(f.source)):fs.readFileSync(f.source));
  for(const [i,f]of files.entries())if(fs.existsSync(f.target)&&!fs.readFileSync(f.target).equals(bytes[i]))throw Error('Refusing to overwrite different artwork: '+f.target);
  if(apply)for(const [i,f]of files.entries()){fs.mkdirSync(path.dirname(f.target),{recursive:true});if(!fs.existsSync(f.target))fs.writeFileSync(f.target,bytes[i],{flag:'wx'});}
  return {operation:apply?'prepared':'plan',files};
}
if(require.main===module){try{const {values:v}=require('node:util').parseArgs({options:{'game-root':{type:'string'},'web-root':{type:'string'},apply:{type:'boolean'}}});if(!v['game-root'])throw Error('Usage: node tools/prepare-art.cjs --game-root PATH [--web-root PATH] [--apply]');console.log(JSON.stringify(prepare(v['game-root'],v['web-root'],v.apply),null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={prepare,iconBitmap};
