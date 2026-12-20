// Offline edition. No dependencies, bundler or runtime server required.
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=(p,enc='utf8')=>fs.readFileSync(path.join(root,p),enc);
const out=path.resolve(process.argv[2]||'Meeting-the-Works-III.html');
const art={model:read('assets/studio.bin','base64')};
for(const file of fs.readdirSync(path.join(root,'assets')).sort()){
 if(file.endsWith('.webp'))art[file.slice(0,-5)]='data:image/webp;base64,'+read('assets/'+file,'base64');
}
const inline=js=>'<script>\n'+js.replace(/<\/script/ig,'<\\/script')+'\n</script>';
const result=read('lobby.html')
 .replace(/<link rel="stylesheet" href="(.*?)">/g,(_,f)=>'<style>\n'+read(f)+'\n</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>{
   const bundle=f==='src/collection.js'?inline('window.INLINE='+JSON.stringify(art)+';')+'\n':'';
   return bundle+inline(read(f));
 })
 .replace('<head>',`<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'">`)
 .replace('</head>',()=>'\n<!--\n'+read('vendor/LICENSE-three.txt')+'\n'+read('SOURCES.md').replace(/--/g,'–')+'\n-->\n</head>');
if(/<script[^>]+ src=|<link rel="stylesheet"/i.test(result))throw Error('Unresolved dependency');
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,result);
console.log(path.basename(out),Buffer.byteLength(result),'bytes,',Object.keys(art).length-1,'images and 1 model archive');


if(!process.argv[2]){
 const hosted=result.replace('</title>',()=>'</title>\n'+read('press/share.html').trim());
 fs.writeFileSync(path.join(root,'index.html'),hosted);
 console.log('Hosted edition includes sharing metadata');
}
