"use strict";
// Historical paintings and original field notes. Entries on the same stop connect on foot.
const route=[
['hague','The Hague','海牙','1882','View of the Sea at Scheveningen','席凡寧根海景','reed','Reeds','蘆葦','Sand caught in the wet paint. I left it there, a little of the shore.','沙粒黏在未乾的顏料上。我留著它，像留下了一小片海岸。',.32,.64,.26],
['potatoes','Nuenen','紐南','1885','The Potato Eaters','吃馬鈴薯的人','cup','Blue saucer','藍碟子','The hands around the dish remember the weight of the soil.','圍著盤子的雙手，記得泥土的重量。',.7,.64,-.26],
['paris','Paris','巴黎','1886','Windmills on Montmartre','蒙馬特的風車','letter','A folded letter','一封摺起的信','Dear brother, there are more colours in this white sky than in all my old paint box.','親愛的弟弟，這片白色天空的顏色，比我舊畫箱裡的還多。',.29,.63,.3],
['house','Arles','亞爾','1888','The Yellow House','黃屋','yellow','Chrome yellow','鉻黃','A house the colour of a lemon. I count the windows twice, once for each of us.','一棟檸檬色的屋子。數了兩次窗戶，一次為我，一次為你。',.69,.61,-.28],
['sunflowers','Arles','亞爾','1888','Sunflowers','向日葵','flower','A bent sunflower','一朵低頭的向日葵','This one has bowed its head. It is the first I wish to paint.','這朵花低下了頭。我想先畫它。',.31,.53,.26],
['cafe','Arles','亞爾','1888','Café Terrace at Night','夜晚露天咖啡座','blue','Cobalt blue','鈷藍','When the gas lamps come on, the street turns the colour of the sea.','煤氣燈亮起來，街道就有了海的顏色。',.32,.65,-.3],
['wheat','Saint-Rémy','聖雷米','1889','Wheat Field with Cypresses','麥田與絲柏','swirl','Wind in the cypress','絲柏間的風','The hills lie down in the heat. Only the cypress will not sleep.','山巒在熱氣中躺下，只有絲柏不肯入睡。',.68,.45,.31],
['night','Saint-Rémy','聖雷米','1889','The Starry Night','星夜','star','The morning star','晨星','A light no bigger than a pinhole can keep the whole sky awake.','一點針孔大的光，足以讓整片天空徹夜不眠。',.37,.43,-.25],
['crows','Auvers-sur-Oise','奧維','1890','Wheatfield with Crows','麥田群鴉','letter','A letter without a stamp','未貼郵票的信','Dear brother, I send you a field. There was no room on the page for the wind.','親愛的弟弟，寄給你一片麥田。紙上留不下那陣風。',.66,.6,.28],
['rhone','Arles','亞爾','1888','Starry Night over the Rhône','隆河上的星夜','star','A star in the water','水中的星星','In the river I can reach the stars without leaving the bank.','在河裡，我不必離岸就能碰到星星。',.39,.58,-.24]
].map(([art,en,zh,year,a,b,type,c,d,f,g,x,y,aim],i)=>({art,place:[en,zh],year,title:[a,b],type,item:[c,d],note:[f,g],x,y,aim,rail:[0,1,2,3,6,8].includes(i)}));
const keysArt='hague potatoes paris house sunflowers cafe wheat night crows rhone hat face bedroom rush guest artist almond hill sower train chair window'.split(' ');
const scenes=[['A room for two','兩個人的房間'],['The sunflowers','向日葵'],['Two easels','兩座畫架'],['When the house falls quiet','屋子靜下來之後'],['The other chair','對面的椅子'],['The third chair','第三張椅子']];
const objects=[['Spectacles','眼鏡'],['Coffee','咖啡'],['Camera','相機'],['Wooden train','木頭火車'],['Watch','腕錶'],['Scarf','圍巾'],['Newspaper','報紙'],['Book','書本'],['Pipe','煙斗'],['Candle','蠟燭']];
const names=['specs','cup','camera','toy','watch','scarf','paper','book','pipe','candle'];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{let v=clamp((x-a)/(b-a));return v*v*(3-2*v)},tau=2*Math.PI;
const seed=n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
const $=id=>document.getElementById(id), art={},stage=$('stage'),ctx=stage.getContext('2d',{alpha:true});
let W=1,H=1,D=1,clock=0,mode='home',lang=0,quiet=false,reduced=false,rt,hs,model,active,drag=null,keys=new Set(),raf=0;
const L=(en,zh)=>lang?zh:en,T=pair=>pair[lang],isPhone=()=>W<680||H>W*1.18;
function newRide(){return {i:0,d:0,x:0,framed:[],found:[],seen:[],ending:false,finished:false}}
function newHome(){return {i:0,chores:[],flowers:[],pair:0,choice:0,finished:false,studio:{chair:0,light:0,weather:0,wall:0,yaw:-.24,items:[]}}}
function loadKey(key){try{return JSON.parse(localStorage.getItem('mtw3.2/'+key))}catch{}}
function storeKey(key,s){try{localStorage.setItem('mtw3.2/'+key,JSON.stringify(s))}catch{}}
// Do not rewrite the other story when a tab loses focus.
const savedCopies={};
function remember(key,value){
 const record=JSON.stringify(value);
 if(savedCopies[key]===record)return;
 storeKey(key,value);savedCopies[key]=record
}
function save(){remember('train',rt);remember('chair',hs);remember('preferences',{lang,quiet,reduced})}
function readProgress(){
 let p=loadKey('preferences')||{};lang=p.lang===1?1:0;quiet=!!p.quiet;reduced=typeof p.reduced==='boolean'?p.reduced:matchMedia('(prefers-reduced-motion: reduce)').matches;
 let t=loadKey('train'),s=loadKey('chair');
 rt=newRide();hs=newHome();
 if(t&&Number.isInteger(t.i)&&route[t.i]&&[t.seen,t.framed,t.found].every(a=>Array.isArray(a)&&a.length<=route.length&&a.length===new Set(a).size&&a.every(j=>Number.isInteger(j)&&route[j]))&&Number.isFinite(t.x)&&Number.isFinite(t.d)){
  rt={...rt,...t,x:clamp(t.x,-1,1),d:clamp(t.d)}
 }
 if(s&&Number.isInteger(s.i)&&scenes[s.i]&&[s.flowers,s.chores,s.studio?.items].every(Array.isArray)&&s.flowers.length<=12&&s.flowers.every(o=>o&&[o.x,o.y].every(Number.isFinite)&&Math.abs(o.x)<=.43&&o.y>=.51&&o.y<1.15&&[0,1,2].includes(o.kind))&&s.studio.items.every(o=>o&&names.includes(o.name)&&[o.x,o.z,o.a].every(Number.isFinite))&&['chair','light','weather','wall','yaw'].every(k=>Number.isFinite(s.studio[k]))&&[0,1,2].includes(s.pair)){
  if(s.chores.length>4||s.chores.some(n=>![0,1,2,3].includes(n))||new Set(s.chores).size!==s.chores.length)return;
 if(s.studio.items.length>4||new Set(s.studio.items.map(o=>o.name)).size!==s.studio.items.length)return;
 const limit={light:3,chair:3,wall:4,weather:4};
 if(Object.keys(limit).some(k=>!Number.isInteger(s.studio[k])||s.studio[k]<0||s.studio[k]>=limit[k]))return;
 hs={...hs,...s,backdrop:[0,1,2].includes(s.backdrop)?s.backdrop:0};
 hs.studio.yaw=clamp(hs.studio.yaw,-.71,.71);settle(hs.studio.items)
 }
}
function tex(k){return window.INLINE?.[k]||'assets/'+k+'.webp'}
function surface(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function cover(g,img,x,y,w,h,ax=.5,ay=.5,scale=1){
 let a=Math.max(w/img.width,h/img.height)*scale,sw=w/a,sh=h/a;
 g.drawImage(img,(img.width-sw)*ax,(img.height-sh)*ay,sw,sh,x,y,w,h)
}
function contain(g,img,x,y,w,h){let s=Math.min(w/img.width,h/img.height);g.drawImage(img,x+(w-img.width*s)*.5,y+(h-img.height*s)*.5,img.width*s,img.height*s)}
function grad(g,x,y,a,b,...cols){let s=g.createLinearGradient(x,y,a,b);cols.forEach((v,i)=>s.addColorStop(i/(cols.length-1),v));return s}
function glow(g,x,y,r,color,alpha=1){g.save();g.globalAlpha*=alpha;let v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,color);v.addColorStop(1,color+'00');g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
const shapes={
 sound:'M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16M19 5Q26 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3Z M16 9L22 15M16 15L22 9',
 home:'M3 11L12 3L21 11M5 10V21H10V15H14V21H19V10',
 map:'M3 5L9 3L15 5L21 3V19L15 21L9 19L3 21ZM9 3V19M15 5V21',
 next:'M4 12H20M13 5L20 12L13 19',left:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',up:'M5 15L12 8L19 15',down:'M5 9L12 16L19 9',
 pause:'M8 5V19M16 5V19',play:'M7 4L20 12L7 20Z',close:'M5 5L19 19M19 5L5 19',
 save:'M12 3V16M6 10L12 16L18 10M4 16V21H20V16',
 retry:'M4 5V11H10M4 11A8.5 8.5 0 1 1 6 18',
 help:'M12 21A9 9 0 1 1 12 3A9 9 0 1 1 12 21M9.5 9A2.6 2.6 0 1 1 13 11.6Q12 12 12 14M12 17V17.2',
 book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
 frame:'M3 9V4H9M15 4H21V9M3 15V20H9M15 20H21V15M8 12H16M12 8V16',
 star:'M12 1Q12 12 1 12Q12 12 12 23Q12 12 23 12Q12 12 12 1Z',
 eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
 walk:'M15 4A1.6 1.6 0 1 1 11.8 4A1.6 1.6 0 1 1 15 4M6 12L8 8L13 7L16 11L20 12M13 7L11 14L15 16L16 21M11 14L9 18L5 21',
 plus:'M5 12H19M12 5V19',minus:'M5 12H19',check:'M4 12L10 18L20 6',back:'M20 12H4M11 5L4 12L11 19',
 flower:'M12 5C9-2 5 2 7 7C0 5 0 12 5 12C-1 15 4 20 8 17C6 23 13 24 13 18C16 24 22 20 18 16C25 18 25 10 19 11C24 7 19 2 16 7Q17 1 12 5ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12'
};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+shapes[k]+'"/></svg>'}
function btn(act,txt,ico='',cl='',show=true){return '<button type="button" class="'+cl+(show?'':' icon')+'" data-do="'+act+'" aria-label="'+txt+'" title="'+txt+'">'+(ico?icon(ico):'')+(show?'<span>'+txt+'</span>':'')+'</button>'}
function small(act,txt,ico,cl=''){return btn(act,txt,ico,cl,false)}
function line(txt){return '<div class="eyebrow">'+txt+'</div>'}
function bar(text,detail=''){return '<div class="heading">'+line(detail)+'<h2>'+text+'</h2></div>'}
function ui(html){$('interface').innerHTML=html}
function pin(act,x,y,label,html,cl=''){return '<button style="left:'+x+'px;top:'+y+'px" data-do="'+act+'" class="pin '+cl+'" aria-label="'+label+'" title="'+label+'">'+html+'</button>'}
function movePin(el,x,y){el.style.left=x+'px';el.style.top=y+'px'}

// Keep each prop inside the woven seat, including when the player rotates it.
// Radii bound the horizontal projection of each Blender mesh, in metres.
const footprint={specs:.122,cup:.097,camera:.148,toy:.138,watch:.14,scarf:.18,paper:.186,book:.168,pipe:.11,candle:.074};
function propRadius(prop,n){return Math.min(footprint[prop.name],n>1?.096:.18)}
function canPlace(prop,x,z,list){
 const r=propRadius(prop,list.length);
 return Math.abs(x)+r<=.227&&Math.abs(z)+r<=.211&&list.every(o=>o===prop||Math.hypot(o.x-x,o.z-z)>=r+propRadius(o,list.length)+.004)
}
function placeProp(list,prop,x,z){
 const r=propRadius(prop,list.length);
 x=clamp(x,r-.226,.226-r);z=clamp(z,r-.21,.21-r);
 if(!canPlace(prop,x,z,list))return false;
 prop.x=x;prop.z=z;return true
}
function settle(list){
 if(list.every(o=>canPlace(o,o.x,o.z,list)))return;
 // Two across in the back, then one or two in front.
 let pair=list.length===2;
 let slots=list.length===1?[[0,0]]:pair?[[-.113,-.041],[.112,.043]]:[[-.112,-.1],[.112,-.1],[list.length===3?0:-.112,.103],[.112,.103]];
 // Preserve a hand-placed composition if a free spot is available.
 let last=list.at(-1);
 if(list.slice(0,-1).every(o=>canPlace(o,o.x,o.z,list.slice(0,-1)))&&
    list.length>2&&slots.some(([x,z])=>placeProp(list,last,x,z)))return;
 list.forEach((o,i)=>{[o.x,o.z]=slots[i]})
}

