// Node-only deterministic regression checks. No browser dependencies.
// Run the real controllers and keep rendering, sound and storage off the device.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
const noop=()=>{},g=new Proxy({},{get:(t,k)=>t[k]||(()=>({addColorStop:noop}))});
const store=new Map(),els=new Map();
const elem=id=>{
 if(!els.has(id))els.set(id,{id,textContent:'',innerHTML:'',style:{},classList:{add:noop,remove:noop},children:[],getContext:()=>g});
 return els.get(id)
};
const context=vm.createContext({
 console,assert,document:{getElementById:elem,createElement:elem},Path2D:class{},
 matchMedia:()=>({matches:false}),window:{},localStorage:{getItem:key=>store.get(key),setItem:(k,v)=>store.set(k,v)},
 sound:{play:noop},atelier:{init:noop,sync:noop,canvas:{},draw:noop,focus:()=>[],project:()=>[0,0]},clearToast:noop,toast:noop
});
const evaluate=code=>vm.runInContext(code,context);
for(const file of ['collection','rail','story'])evaluate(read('src/'+file+'.js'));
evaluate('W=800;H=450;makeRelief=()=>null;for(let k of keysArt)art[k]={width:1200,height:810};readProgress()');
const all=evaluate('keysArt');
for(const k of all)assert.equal(fs.readFileSync(path.resolve(__dirname,'../assets/'+k+'.webp')).subarray(8,12).toString('ascii'),'WEBP');
assert.equal(read('assets/studio.bin').slice(0,4),'ARL1');
console.log('All '+all.length+' images and model archive present');
evaluate('rail.start()');
for(let i=0;i<10;i++){
 assert.equal(evaluate('rt.i'),i);
 evaluate('rail.tick(7);rail.tick(.06)');
 assert.equal(evaluate('rail.phase'),'walk');
 evaluate("rail.key('e');rail.key('e');rail.key('f'); for(let j=0;j<32;j++)rail.tick(.06)");
 assert.equal(evaluate('rt.found.length'),i+1);
 assert.equal(evaluate('rt.framed.length'),i+1);
 assert.equal(evaluate('rt.seen.length'),i+1);
 evaluate("rail.act('auto');for(let j=0;j<36&&rail.phase==='walk';j++)rail.tick(.52)");
}
assert.equal(evaluate('rail.phase'),'river');
evaluate("rail.act('see');rail.tick(6.3);rail.tick(4.1);readProgress();rail.start()");
assert.equal(evaluate('rail.phase'),'museum');
assert.equal(evaluate('rt.finished'),true);
console.log('Ten walks, ten finds, ten frames, river, gallery and resume');
evaluate("rt=newRide();rail.start();rail.act('arrive');rail.act('auto');reduced=true;for(let j=0;j<150&&rail.phase!=='river';j++)rail.tick(2)");
assert.equal(evaluate('rail.phase'),'river');
assert.equal(evaluate('rt.found.length+rt.framed.length'),0);
console.log('Unassisted ending with zero collectibles and reduced motion');
evaluate("house.start(); for(let k of [2,0,2,3,1])house.act('task'+k); house.act('go1');for(let j=0;j<14;j++)house.act('bloom'+j%3);house.act('compose');house.act('go2')");
assert.equal(evaluate('hs.chores.length'),4);
assert.equal(evaluate('hs.flowers.length'),12);
evaluate("for(let k of [0,1,2]){house.act('pair'+k);house.act('compare');house.act('edit')}house.act('go3');house.act('leave');house.act('reconsider');house.act('clear');house.act('sit');house.act('turn');house.act('self');house.act('mirror');house.act('go5')");
assert.equal(evaluate('hs.finished&&hs.choice===2&&hs.i===5'),true);
evaluate("house.act('put2');house.act('put3');house.act('put1');house.act('put4');house.act('put5');house.act('cycleweather');lang=1;save();readProgress()");
assert.equal(evaluate('hs.studio.items.length===4&&hs.studio.weather===1&&lang===1&&hs.i===5&&hs.flowers.length===12'),true);
console.log('Both chair choices, bloom and item limits, easels, mirror, studio and language save');
evaluate("let rnd=seed(286);for(let j=0;j<500;j++){let list=[];for(let i=0;i<4;i++){let item={name:names[(i+j)%10],x:0,z:0,a:0};list.push(item);settle(list);for(let k=0;k<10;k++)placeProp(list,item,rnd()-.5,rnd()-.5);assert.ok(list.every(ob=>canPlace(ob,ob.x,ob.z,list)))}}");
console.log('500 seeded seat layouts with 20,000 placement attempts');
store.set('mtw3.2/train','{}');store.set('mtw3.2/chair','{broken');
evaluate("readProgress();assert.ok(!rt.seen.length&&!hs.i);localStorage.setItem=localStorage.getItem=()=>{throw Error('blocked')};save();readProgress()");
console.log('Malformed and blocked storage recovered');

