// Rebuild and compare the embedded bytes against the working tree.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const home=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'works-'));
try{
 const out=path.join(tmp,'offline.html');
 execFileSync(process.execPath,[path.join(home,'tools/pack.cjs'),out]);
 const index=fs.readFileSync(out,'utf8');
 const copies=JSON.parse(index.match(/window\.INLINE=(\{.*\});\n/)[1]);
 for(const file of fs.readdirSync(path.join(home,'assets'))){
  if(!file.endsWith('.webp')&&file!=='studio.bin')continue;
  const bytes=fs.readFileSync(path.join(home,'assets',file));
  const copy=file==='studio.bin'?copies.model:copies[file.split('.')[0]].split(',')[1];
  assert.ok(bytes.equals(Buffer.from(copy,'base64')),file)
 }
 assert.ok(!/<script src=|<link rel="stylesheet"/.test(index));
 assert.ok(index.includes("connect-src 'none'")&&index.includes('The MIT License'));
 const shipped=path.join(home,'Meeting-the-Works-III.html');
 if(fs.existsSync(shipped))assert.ok(fs.readFileSync(shipped).equals(fs.readFileSync(out)),'Rebuild the standalone using node tools/pack.cjs');
 const hosted=fs.readFileSync(path.join(home,'index.html'),'utf8');
 const share=fs.readFileSync(path.join(home,'press/share.html'),'utf8').trim();
 assert.ok(hosted.includes(share)&&hosted.replace('\n'+share,'')===index,'Hosted edition differs from approved offline build');
 console.log('Offline build, network restriction, license and all embedded assets verified');
}finally{fs.rmSync(tmp,{recursive:true})}
