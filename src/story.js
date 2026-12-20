"use strict";
const house=(()=>{
 let s,selected=-1,fade=0,failed=false,dragPick=false,pane=0,pose=0,reveal=false,changes=0,lastFrame=0,standing=0;
 const chores=[['Open the shutters','打開百葉窗'],['Smooth the linen','鋪整床單'],['Hang The Sower','掛上《播種者》'],['Pull up a chair','把椅子拉過來']];
 const plants=[['Lemon','檸黃'],['Amber','琥珀'],['Bowed','垂首']];
 const seats=[['Rush','藤編椅'],['Armchair','扶手椅'],['Blue','藍木椅']];
 const moods=[['Morning','早晨'],['Sunset','黃昏'],['Lamplight','燈下']];
 const walls=[['Turquoise','青綠'],['Ochre','赭黃'],['Rose','玫瑰'],['Indigo','靛藍']];
 const weather=[['Sun','晴天'],['Stars','星夜'],['Rain','雨天'],['Blossoms','花季']];
 const xs=[.004,-.24,.242,-.119,.149,-.377,.39,-.032,.23,-.217,-.026,.16],ys=[.805,.838,.716,1.019,.997,.646,.875,.584,.52,.595,1.135,.859];
 const items=()=>hs.i===1?hs.flowers:hs.studio.items;
 function resetView(){s.yaw=0;s.zoom=0;s.rise=0;if(hs.i===5)hs.studio.yaw=-.24}
 function start(){
  try{atelier.init();failed=false;atelier.canvas.hidden=false}catch(e){failed=true;console.error(e);modal('no3d',L('WebGL required','需要 WebGL'),'<p>'+L('Open the game with hardware acceleration enabled in a current browser. Your work is saved.','請在支援硬體加速的瀏覽器開啟遊戲。已保留進度。')+'</p>'+btn('home',L('Both stories','雙篇選單'),'home','act'));return}
  openChapter()
 }
 function openChapter(){
  let i=hs.i;selected=-1;pane=0;pose=0;reveal=false;standing=0;lastFrame=0;changes=1;fade=0;
  if(i===1&&hs.flowers.length)selected=hs.flowers.length-1;
  if(i===5&&hs.studio.items.length)selected=hs.studio.items.length-1;
  s={open:+hs.chores.includes(0),yaw:0,rise:0,zoom:0,backdrop:hs.backdrop||0,pigment:i===0?.1+hs.chores.length*.213:i===1?.45:.95};
  if(i===2&&!hs.flowers.length)hs.flowers=xs.slice(0,6).map((x,j)=>({x,y:ys[j],kind:j%3}));
  atelier.sync();layout();clearToast();save()
 }
 function jump(i,restart=false){
  if(!scenes[i])return;
  if(restart&&i===0)hs.chores=[];
  if(i===3&&restart)hs.choice=0;
  hs.i=i;openChapter();sound.play('enter')
 }
 function layout(){
  if(failed)return;
  let i=hs.i,header=bar(T(scenes[i]),L('Arles · 1888','亞爾 · 1888')+'　 /　'+['I','II','III','IV','V','VI'][i]);
  let pins='',caption='',buttons='',alt='';
  if(i===0){
   chores.forEach((p,j)=>{if(!hs.chores.includes(j))pins+=pin('task'+j,-60,-60,T(p),icon('plus'),'task')});
   let done=hs.chores.length;
   caption=done===0?L('Someone is coming to stay. Will you make a place for him?','有人要來住一陣子。能為他留個位置嗎？'):done<4?L('Prepare the room. Touch the lit marks.','輕觸亮點，為朋友布置房間。'):L('The bed is made. All the room needs now is a little yellow.','床鋪好了。只差一點黃色。');
   if(done<4)buttons=btn('task'+chores.findIndex((_,i)=>!hs.chores.includes(i)),T(chores.find((_,j)=>!hs.chores.includes(j))),'plus','act');
   else buttons=btn('original',L('See The Bedroom','欣賞《臥室》'),'frame','pill')+btn('go1',L('Gather flowers','採花'),'flower','act');
   header=bar(T(scenes[0]),L('Arles · 1888','亞爾 · 1888')+'　/　'+done+' · 4');
  }else if(i===1){
   if(!pose){
    caption=hs.flowers.length?L('Drag a bloom to arrange it.','拖曳花朵，調整姿態。'):L('Choose a bloom for the empty vase.','為空花瓶選一朵花。');
    buttons=plants.map((o,j)=>btn('bloom'+j,T(o),'flower','pill')).join('')+small('tone',L('Change wall colour','更換牆色'),'eye','pill')+
     (hs.flowers.length?small('remove',L('Remove bloom','移除花朵'),'minus')+btn('compose',L('Paint','畫下來'),'frame','act'):'');
    if(selected>=0)pins=pin('chosen',-70,-70,L('Move bloom','移動花朵'),'<span></span>','draggable');
   }else{
    caption=L('A little sun to hang beside his bed.','把一點陽光，掛在他的床邊。');
    buttons=btn('edit',L('Arrange','調整'),'retry','pill')+btn('export',L('Keep painting','收藏畫作'),'save','pill')+btn('go2',L('Welcome him','迎接朋友'),'next','act')
   }
  }else if(i===2){
   caption=pose?L('I painted the flowers. He painted me painting them.','我畫向日葵。他畫下了畫向日葵的我。'):L('Choose what to set side by side on the easels.','選一對畫作，放在兩座畫架上對照。');
   if(!pose){
    buttons=[['Sunflowers','向日葵'],['The fields','田野'],['Night','夜色']].map((n,j)=>btn('pair'+j,T(n),'','choice'+(hs.pair===j?' active':''))).join('')+btn('compare',L('Compare','並看'),'eye','act');
    pins=[0,1].map(i=>pin('compare',-60,-60,i?L('Right easel','右方畫架'):L('Left easel','左方畫架'),icon('eye'),'easel')).join('')
   }else{
    caption=[caption,L('Two fields I painted, a year apart. In one, a hand scatters grain.','相隔一年，我畫了兩片田。其中一片，有人正撒下種子。'),L('I painted the stars twice. Once in the sky, once in the river.','我畫了兩次星星。一次在天上，一次在河裡。')][hs.pair];
    buttons=btn('edit',L('Another subject','再選題材'),'retry','pill')+btn('go3',L('Another morning','又一個清晨'),'next','act')
   }
  }else if(i===3){
   if(!hs.choice){
    caption=L('His easel is gone. Shall I leave the books and candle?','他的畫架不見了。書和燭臺，要留下嗎？');
    buttons=btn('leave',L('Leave them','留著'),'','act')+btn('clear',L('Put them away','收起來'),'','tonal')
   }else{
    caption=hs.choice===2?L('The weave still dips where the books lay.','書放過的地方，還留著一道淺痕。'):L('I wonder which of these books he finished.','不知道這兩本書，他讀完了哪一本。');
    buttons=btn('reconsider',L('Change my mind','再想一想'),'retry','pill')+btn('sit',L('Sit down','坐下'),'down','act')
   }
   if(pose){
    caption=L('Paul Gauguin. His portrait, without his face.','保羅・高更。一幅沒有臉孔的肖像。');
    buttons=btn('turn',L('Stand and turn around','起身，回頭'),'retry','act')
   }
  }else if(i===4){
   caption=pose?L('And here is the chair I have just left.','這是我剛才坐的那張椅子。'):L('A familiar pipe. A patch of sunlight.','熟悉的煙斗，一小塊陽光。');
   buttons=pose?btn('mirror',L('Look into the mirror','望向鏡子'),'eye','act'):btn('self',L('See the painting','看這幅畫'),'frame','act');
   if(reveal){
    $('pins').innerHTML='';ui('<div class="finale"><h2>'+L('Vincent van Gogh','文森・梵谷')+'</h2><p>'+L('Arles, 1888. Two painters shared the Yellow House for a season. Vincent painted each chair as a portrait.','1888 年，亞爾。兩位畫家在黃屋短暫共居。梵谷為兩個人，各畫了一張椅子作為肖像。')+'</p><div class="row">'+btn('home',L('Both stories','雙篇選單'),'home','pill')+btn('go5',L('A third chair','第三張椅子'),'next','act')+'</div></div>');return
   }
  }else{
   header=bar(L('Whom would you paint?','你想畫誰？'),L('The third chair','第三張椅子'));
   let a=hs.studio,it=items()[selected],panel='',controls='';
   if(pane===0)panel=objects.map((o,j)=>btn('put'+j,T(o),'','choice'+(a.items.some(q=>q.name===names[j])?' active':''))).join('');
   if(pane===1)panel=[['chair',seats],['light',moods],['wall',walls],['weather',weather]].map(([k,l])=>btn('cycle'+k,T(l[a[k]]),'retry','tonal')).join('');
   if(pane===1)panel+=small('centre',L('Centre view','視角回正'),'frame');
   if(pane===2)panel=it?small('west',L('Left','向左'),'left')+small('north',L('Farther','向後'),'up')+small('south',L('Closer','向前'),'down')+small('east',L('Right','向右'),'right')+btn('rotate',L('Rotate','旋轉'),'retry','tonal')+btn('remove',L('Remove','移除'),'minus','tonal'):'';
   let note=it?T(objects[names.indexOf(it.name)])+'　·　'+L('Drag to place','拖曳擺放'):L('Choose an object. Drag the background to orbit.','選擇物件。拖曳背景可轉動視角。');
   if(pane===0&&W<910)note=L('Swipe for more objects. Drag the room to turn.','左右滑動查看更多物件，拖曳背景轉動視角。');
   if(it&&pane!==1)pins=pin('chosen',-70,-70,T(objects[names.indexOf(it.name)]),'<span></span>','draggable');
   controls=btn('pane0',L('Objects','物件'),'plus','choice'+(pane===0?' active':''))+btn('pane1',L('Setting','場景'),'eye','choice'+(pane===1?' active':''));
   if(it)controls+=btn('pane2',L('Place','擺放'),'frame','choice'+(pane===2?' active':''));
   controls+=btn('export',L('Print','輸出'),'save','act');
   alt='<div class="palette pane'+pane+'"><small>'+(pane===1?L('Chair　·　Light　·　Wall　·　Window','椅子　·　光線　·　牆色　·　窗景'):note)+'</small><div class="row selectlist">'+panel+'</div><div class="row">'+controls+'</div></div>';
  }
  $('pins').innerHTML=pins;
  ui(header+(alt||'<div class="dock"><div class="caption">'+caption+'</div><div class="row">'+buttons+'</div></div>'));
  changes=2
 }
 function add(k){
   if(hs.i===1){
    let j=items().length;if(j>=12){toast(L('Twelve blooms. Remove one to make room.','已有十二朵，先移除一朵。'));return}
    let free=xs.map((x,i)=>i).find(i=>!items().some(o=>Math.hypot(o.x-xs[i],o.y-ys[i])<.09))??j;
    items().push({x:xs[free],y:ys[free],kind:k});selected=j
   }else{
    let list=items(),name=names[k],old=list.findIndex(o=>o.name===name);
    if(old!==-1){selected=old;pane=2;layout();return}
    if(list.length===4){toast(L('Give the next object some space. Select an object to remove it.','請先選取並移除一件物品，騰出位置。'));return}
    list.push({name,x:0,z:0,a:name==='camera'?-.23:.12});settle(list);selected=list.length-1;pane=2
   }
   sound.play('wood');sync()
 }
 function sync(){atelier.sync();changes=2;layout();save()}
 function act(a){
  if(failed)return;
  let i=hs.i,studio=hs.studio;
  if(a.startsWith('go')){jump(+a.slice(2));return}
  if(a.startsWith('task')){
    let j=+a.slice(4);if(hs.chores.includes(j))return;
    hs.chores.push(j);sound.play('wood');sync();
    toast([L('Sunlight on the floorboards.','陽光照在地板上。'),L('Clean sheets, turned down.','鋪好乾淨的床單。'),L('A field above the bed.','在床頭掛一片田野。'),L('A place by the window.','窗旁留了個位置。')][j],2.2);return
  }
  if(a==='original'){modal('bedroom',L('The Bedroom','臥室'),'<img class="print" src="'+tex('bedroom')+'"><p>'+L('Arles, 1888. A room to rest in, painted with strong, simple colours.','1888 年，亞爾。用明快而單純的色彩，畫出一間可以安歇的房間。')+'</p>'+btn('go1',L('Gather flowers','採花'),'flower','act'));return}
  if(a.startsWith('bloom'))return add(+a.slice(5));
  if(a.startsWith('put'))return add(+a.slice(3));
  if(a.startsWith('pane')){pane=+a.slice(4);layout();return}
  if(a==='centre'){resetView();changes=2;save();return}
  if(a==='tone'){s.backdrop=(s.backdrop+1)%3;hs.backdrop=s.backdrop}
  if(a==='remove'){if(selected>=0)items().splice(selected,1);selected=items().length-1;if(selected<0)pane=0;if(i===5)settle(items())}
  if(a==='rotate'&&items()[selected])items()[selected].a+=Math.PI/8;
  if(a==='compose'){pose=1;resetView();sound.play('paint');fade=0}
  if(a==='edit'){pose=0;fade=0;resetView()}
  if(a.startsWith('pair')){hs.pair=+a.slice(4);sound.play('paint')}
  if(a==='compare'){pose=1;fade=0;sound.play('paint')}
  if(a==='clear'||a==='leave'||a==='reconsider'){hs.choice=a==='clear'?2:a==='leave'?1:0;sound.play('wood')}
  if(a==='sit'){pose=1;fade=0;sound.play('paint')}
  if(a==='turn'){jump(4);standing=reduced?0:1;return}
  if(a==='self'){pose=1;fade=0;sound.play('paint')}
  if(a==='mirror'){reveal=true;fade=0;hs.finished=true;sound.play('find')}
  if(a.startsWith('cycle')){
   let k=a.slice(5);studio[k]=(studio[k]+1)%({chair:3,wall:4,light:3,weather:4}[k]);sound.play('glass')
  }
  if(a==='export'){printArt();return}
  if(['west','north','south','east'].includes(a)){
   delta(({west:-1,east:1}[a]||0)*.018,({north:-1,south:1}[a]||0)*.018);return
  }
  sync()
 }
 function journal(){
  modal('index',L('The Yellow House','黃屋'),'<p>'+L('Return to a scene, or go straight to the portrait studio. Your arrangements stay on this device.','重溫故事，或直接到畫室。你的作品只會存在這台裝置上。')+'</p><div class="chrono">'+scenes.map((n,i)=>'<button aria-current="'+(i===hs.i)+'" data-do="go'+i+'"><img alt="" src="'+tex(['bedroom','sunflowers','sower','guest','rush','chair'][i])+'"><span>'+('0'+(i+1))+'　'+T(n)+'</span></button>').join('')+'</div>')
 }
 function down(d){
  if(failed)return;
  dragPick=false;if(pose)return;
  if([1,5].includes(hs.i)){
   let ids=atelier.focus(),best=hs.i===5?53:42;
   ids.forEach(([x,y],j)=>{let dist=Math.hypot(x-d.x,y-d.y);if(dist<best){best=dist;selected=j;dragPick=true}});
   if(dragPick){if(hs.i===5)pane=2;layout();save()}
  }
 }
 function delta(dx,dz){
  let it=items()[selected];if(!it)return;
  if(hs.i===1){it.x=clamp(it.x+dx,-.42,.42);it.y=clamp(it.y-dz,.515,1.14)}
  if(hs.i===5&&!placeProp(items(),it,it.x+dx,it.z+dz)){
   if(!placeProp(items(),it,it.x+dx,it.z))placeProp(items(),it,it.x,it.z+dz)
  }
  atelier.sync();changes=2;save()
 }
 function move(d,dx,dy){
  if(failed||pose)return;
  if(dragPick&&items()[selected]){
   let it=items()[selected];let st=hs.i===5;
   let v=atelier.intersect(d.x,d.y,st),p=atelier.intersect(d.x-dx,d.y-dy,st);delta(v.x-p.x,st?v.z-p.z:p.y-v.y);return
  }
  if(hs.i===5)hs.studio.yaw=clamp(hs.studio.yaw-dx/W*2.3,-.71,.71);
  else s.yaw=clamp(s.yaw-dx/W*2.5,-1.22,1.22);
  s.rise=clamp(s.rise+dy/H*1.6,-.33,.48);changes=2;
 }
 function up(){dragPick=false}
 function key(k){
  if(failed)return;
  if(k==='0'){resetView();changes=1;save()}
  if(k===' '){let control=$('interface').querySelector('.act');if(control)act(control.dataset.do)}
  if(k==='delete'&&[1,5].includes(hs.i)&&!pose)act('remove');
  if((k==='['||k===']')&&[1,5].includes(hs.i)&&items().length&&!pose){
   const count=items().length;selected=(selected+(k===']'?1:-1)+count)%count;
   if(hs.i===5)pane=2;layout()
  }
 }
 function input(dt){
  const press=(a,b)=>+(keys.has(a)||keys.has(b));
  let dx=press('a','arrowleft')-press('d','arrowright'),dy=press('w','arrowup')-press('s','arrowdown');
  if((dx||dy)&&!pose){
   if([1,5].includes(hs.i)&&selected!==-1){delta(-dx*dt*.26,-dy*dt*.26);return}
   s.yaw=clamp(s.yaw-dx*dt*1.2,-1.22,1.22);s.zoom=clamp(s.zoom+dy*dt,-.36,hs.i===0?1:.42);
   if(hs.i===5)hs.studio.yaw=clamp(hs.studio.yaw-dx*dt,-.71,.71);
   changes=2
  }
 }
 function pinPositions(){
  let pins=$('pins').children;if(!pins.length)return;
  let pts=atelier.focus();
  for(let j=0;j<pins.length;j++){
   let p=pins[j],id=p.classList.contains('task')?+p.dataset.do.slice(4):p.classList.contains('draggable')?selected:j;
   if(!pts[id])continue;
   let [x,y]=pts[id];
   movePin(p,clamp(x,32,W-32),clamp(y,(isPhone()?150:92),H-105))
  }
 }
 function paintOverlay(){
  let g=ctx;
  if(!pose&&hs.i===0&&!hs.chores.includes(0)){
   let [x,y]=atelier.project(-1.74,1.14,-1.38);glow(g,x,y,H*.112,'#ffba42',.43)
  }
  if(!pose||hs.i===1)return;
  if(hs.i===2){
   g.save();g.globalAlpha=fade;
   g.fillStyle='#0a1523df';g.fillRect(0,0,W,H);
   let names=[['bouquet','artist'],['wheat','sower'],['night','rhone']][hs.pair];
   let tag=[[L('Your still life','你的靜物畫'),L('Paul Gauguin · 1888','保羅・高更 · 1888')],[L('Wheat Field with Cypresses · 1889','麥田與絲柏 · 1889'),L('The Sower · 1888','播種者 · 1888')],[L('The Starry Night · 1889','星夜 · 1889'),L('Starry Night over the Rhône · 1888','隆河上的星夜 · 1888')]][hs.pair];
   for(let i of [0,1]){
    let vertical=H>W*1.12;let x=vertical?W*.5:W*(.291+i*.418),y=vertical?H*(.292+i*.30):H*.458;
    let height=H*(vertical?.197:H<510?.39:.509),width=W*(vertical?.76:.375);
    mount(g,art[names[i]],x,y,width,height);
    g.fillStyle='#ffe39e';g.textAlign='center';g.font=(vertical||H<500?13:16)+'px Georgia';
    g.fillText(tag[i],x,y+height*.5+(H<540?25:30),width)
   }
   g.restore()
  }else{
   let mir=reveal,ys=mir?.363:.474;
   g.save();g.globalAlpha=fade;g.fillStyle=mir?'#102234fc':'#071524bc';g.fillRect(0,0,W,H);
   if(mir){
    let x=W*.5,y=H*ys,r=Math.min(H*(H<500?.227:.25),W*.377),ry=r*1.21;
    glow(g,x,y,H*.559,'#4f7789',.48);
    for(let j=0;j<6;j++){g.beginPath();g.ellipse(x,y,r+13-j*2.55,ry+13-j*2.55,0,0,tau);g.fillStyle=['#734827','#e6aa42','#ffe09e','#804621','#e0b065','#553422'][j];g.fill()}
    g.beginPath();g.ellipse(x,y,r,ry,0,0,tau);g.clip();cover(g,art.face,x-r,y-ry,r*2,ry*2)
   }else mount(g,art[hs.i===3?'guest':'rush'],W*.5,H*ys,W*.785,H*.613);
   g.restore()
  }
 }
 function tick(dt){
  if(failed)return;
  input(dt);
  let newOpen=hs.chores.includes(0)?1:0,amt=reduced?1:1-Math.exp(-dt*4);
  let imp=hs.i===0?.13+.213*hs.chores.length:hs.i===1&&!pose?.43:1;
  if(Math.abs(s.open-newOpen)+Math.abs(imp-s.pigment)>.003)changes=2;
  s.open=mix(s.open,newOpen,amt);s.pigment=mix(s.pigment,imp,amt);
  if(reduced)standing=0;
  if(standing>0){standing=Math.max(0,standing-dt/1.45);s.yaw=.86*standing;s.rise=.32*standing;s.zoom=-.25*standing;changes=2}
  if(changes>0||!reduced&&clock-lastFrame>.05&&(hs.i===0&&!newOpen||hs.i===3||hs.i===5&&(hs.studio.light===2||hs.studio.weather!==0))){
   atelier.draw(s,Math.round(W*D),Math.round(H*D));lastFrame=clock;changes--;pinPositions()
  }
  ctx.clearRect(0,0,W,H);
  fade=reduced?1:clamp(fade+dt*.83);paintOverlay()
 }
 function printArt(){
  let isVase=hs.i===1,can=surface(1800,2200),g=can.getContext('2d');
  let view={...s,zoom:0,rise:isVase?0:s.rise,yaw:0};
  let out=atelier.draw(view,1800,2200,true);
  g.drawImage(out,0,0);vignette(g,1800,2200,.22);
  // Dry-brush hatching follows the local luminance gradient of the composed 3D still life.
  let arr=g.getImageData(0,0,1800,2200).data,rand=seed(1415);
  function lum(k){return arr[k]*.27+arr[k+1]*.53+arr[k+2]*.2}
  g.lineCap='round';
  for(let i=0;i<104000;i++){
   let x=Math.floor(rand()*1788)+6,y=Math.floor(rand()*2188)+6,j=(x+y*1800)*4;
   let dx=lum(j+12)-lum(j-12),dy=lum(j+21600)-lum(j-21600);
   let a=Math.atan2(dy+3,dx+1)+Math.PI/2+.21*Math.sin(x*.013+y*.017);
   let b=(rand()-.5)*42,sc=3+rand()*12;
   let col=[0,1,2].map(q=>clamp((arr[j+q]+b)|0,0,255));
   g.strokeStyle='rgba('+col.join(',')+',.38)';g.lineWidth=2+rand()*5;
   g.beginPath();g.moveTo(x-Math.cos(a)*sc,y-Math.sin(a)*sc);g.quadraticCurveTo(x+2,y-2,x+Math.cos(a)*sc,y+Math.sin(a)*sc);g.stroke()
  }
  changes=2;atelier.draw(s,Math.round(W*D),Math.round(H*D));
  printModal(can,isVase?'My-Sunflowers':'The-Third-Chair',isVase?L('My Sunflowers','我的向日葵'):L('An unspoken portrait','無聲的肖像'),L('1800 × 2200 · Your composition stays on this device.','1800 × 2200 · 作品只保留在這台裝置上。'))
 }
 return {start,jump,journal,layout,act,tick,down,move,up,key,resize(){changes=2}}
})();
