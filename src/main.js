"use strict";
const dialogue=$('dialog');
const held=new Map();
let lastNote=0,showing='',lastTime=0;
function toast(text,sec=3){$('note').textContent=text;$('note').classList.add('show');lastNote=clock+sec}
function silence(){held.clear();keys.clear();drag=null;sound.hush()}
function clearToast(){lastNote=0;$('note').classList.remove('show');$('note').textContent=''}
function common(){
 const home=mode==='home',isRail=mode==='train';
 $('common').innerHTML='<div class="nav">'+(home?small('about',L('About the volume','關於本作'),'book'):
 small('home',L('Both stories','回到雙篇選單'),'home')+small('index',isRail?L('Field journal','旅行手札'):L('Chapters','章節'),'book')+small('help',L('Controls','操作說明'),'help'))+
 '</div><div class="tools"><button class="language" aria-label="'+L('繁體中文','English')+'" data-do="language">'+L('繁','EN')+'</button>'+
 small('sound',quiet?L('Turn on sound','開啟聲音'):L('Mute','靜音'),quiet?'mute':'sound')+
 (home?small('help',L('Options','選項'),'help'):small('pause',L('Pause','暫停'),'pause'))+'</div>';
 document.documentElement.lang=L('en','zh-Hant');document.title=L('Meeting the Works III · Vincent van Gogh','與作品相遇 III・文森・梵谷');document.body.classList.toggle('reduced',!!reduced);
}
function lobby(){
 mode='home';active=null;silence();common();save();clearToast();if($('room'))$('room').hidden=true;
 ctx.clearRect(0,0,W,H);$('pins').innerHTML='';ui('');$('home').style.setProperty('--sky','url("'+new URL(tex('night'),document.baseURI).href+'")');
 function panel(name,n,title,action){return '<button class="cover" data-do="'+name+'"><img src="'+tex(name)+'" alt=""><span class="cover-text"><span class="eyebrow kicker">'+n+'</span><strong>'+title+'</strong><span class="launch">'+action+icon('next')+'</span></span></button>'}
 $('home').innerHTML='<div class="brand"><div class="eyebrow kicker">'+L('Meeting the Works · III','與作品相遇 · 第三卷')+'</div><h1>'+L('Vincent <em>van</em> Gogh','文森・梵谷')+'</h1></div><div class="covers">'+panel('train','I',L('The Yellow Train','黃色列車'),rt.finished?L('Visit the gallery','前往展廳'):rt.seen.length?L('Continue the journey','繼續旅程'):L('Board the train','上車'))+panel('chair','II',L('The Other Chair','對面的椅子'),hs.i===5?L('Return to the studio','回到畫室'):hs.i||hs.chores.length?L('Continue the story','繼續故事'):L('Enter the house','走進黃屋'))+'</div><div class="studio">'+icon('star')+' Jolly Chubby Studio '+icon('star')+'</div>'
}
function enter(m){
 if(!model||!art.window)return;
 silence();clearToast();$('home').innerHTML='';mode=m;active=m==='train'?rail:house;common();
 if($('room'))$('room').hidden=m!=='chair';
 active.start();save();sound.play('enter');active.layout();
}
function modal(what,title,body){
 silence();showing=what;
 dialogue.innerHTML=small('close',L('Close','關閉'),'close','x')+line(L('Meeting the Works · III','與作品相遇 · 第三卷'))+'<h2 id="dialog-title">'+title+'</h2>'+body;
 dialogue.setAttribute('aria-labelledby','dialog-title');if(!dialogue.open)dialogue.showModal();dialogue.scrollTop=0;
}
function resume(){let unavailable=showing==='no3d';showing='';dialogue.close();lastTime=0;keys.clear();dialogue.replaceChildren();if(unavailable)lobby()}
function printModal(can,name,title,blurb=''){
 const src=can.toDataURL('image/png');
 modal('print',title,'<img id="proof" class="print" alt="'+title+'"><p class="fine">'+blurb+' '+L('You can also save the image directly.','也能直接長按圖片儲存。')+'</p><div class="row"><a id="png" class="act" download="'+name+'.png">'+icon('save')+L('Save PNG','儲存 PNG')+'</a>'+btn('close',L('Back','返回'),'back','tonal')+'</div>');
 $('proof').src=src;$('png').href=src
}
function showMenu(what){
 const t=mode==='train';
 if(what==='about')return modal(what,L('One painter, two stories','一位畫家，兩段故事'),'<p>'+L('The Yellow Train follows a painter through places he knew. The Other Chair stays in Arles and makes room for someone else. Begin with either story.','《黃色列車》沿著畫家的足跡旅行。《對面的椅子》留在亞爾，為另一個人留個位置。兩篇都可以先玩。')+'</p><p>'+L('The railway, the notes and the scenes of domestic life are imagined. The route crosses years and ends with a memory. The notes are inspired by the letters to Theo. Only the gallery’s closing line is excerpted from a letter, number 638.','列車、手札與屋內情節是想像的故事。沿途跨越數年，最後回到記憶之中。手札取材自與西奧的通信，為本作重新創作。僅展廳結語節錄自第 638 封信。')+'</p><p>'+L('The historical paintings are by Vincent van Gogh, except for Paul Gauguin’s The Painter of Sunflowers. Reproductions via Wikimedia Commons. The two covers and carriage frame are AI illustrations.','歷史畫作出自梵谷，高更的《畫向日葵的畫家》除外。圖像來自維基共享資源。兩張封面與車窗為 AI 插畫。')+'</p><div class="fine">Jolly Chubby Studio  ·  2026  ·  Three.js</div>');
 if(what==='index')return active.journal();
 let body=mode==='home'?L('Choose either painting to begin. Each story saves separately in this browser when local storage is available.','選一幅畫開始。瀏覽器若允許本機儲存，兩篇故事將分別記錄進度。'):t?
 L('Walk with ↑ or W. Hold the walk button, or use Play to travel hands-free. Drag or use ← → to look around. Space toggles walking. ↓ or S steps back.','按 ↑ 或 W 行走。也可按住腳步按鈕，或按播放自動前進。拖曳或用 ← → 看四周。空白鍵切換自動行走。按 ↓ 或 S 後退。')+'</p><p>'+L('Seek the little gold diamond near the middle of each walk. Align it with the finder for a complete painting. Use the frame button or F for help. Tap a glowing keepsake or press E. All discoveries are optional.','每段路的中途會出現金色菱形。對準取景框就能看見完整畫作，也可按取景鍵或 F 協助對準。輕觸發光的物件或按 E 收藏。探索項目皆可略過。'):
 L('Tap the glowing marks or tab to a control and press Enter. Drag to look around the room. Use the arrow keys or W A S D to adjust the view. Follow the words at the foot of the scene.','點亮點，或以 Tab 選擇，再按 Enter。拖曳可環顧房間。用方向鍵或 W A S D 調整視角。畫面下方會提示下一步。')+'</p><p>'+L('Drag flower heads or the selected object to arrange them. Use [ and ] to select an item, then the arrows to move it. In the studio, drag empty space to turn your view. Press 0 to centre it. Use the book to revisit any chapter.','拖曳花朵或選取的物品來擺放，用 [ 和 ] 選取物件，方向鍵可微調。在畫室拖曳空處可轉動視角，按 0 回正。用手札回到任一章節。');
 modal(what,what==='pause'?L('Paused','已暫停'):L('How to play','操作說明'),'<p>'+body+'</p><p class="fine">'+L('M · Sound　 P · Pause　 B · Journal　 Esc · Close','M 聲音　P 暫停　B 手札　Esc 關閉')+'</p><div class="row">'+btn('motion',reduced?L('Reduced motion','已減少動態'):L('Full motion','完整動態'),reduced?'check':'eye','tonal')+btn('sound',quiet?L('Sound off','聲音關閉'):L('Sound on','聲音開啟'),quiet?'mute':'sound','tonal')+btn('close',L('Return','返回'),'play','act')+'</div>'+(mode==='home'?'':'<div class="row">'+btn('restart',L('Restart chapter','重玩本章'),'retry','tonal')+btn('again',L('Replay from start','從頭開始'),'back','tonal')+btn('home',L('Both stories','雙篇選單'),'home','tonal')+'</div>'))
}
function command(a){
 if(!a)return;
 sound.unlock();
 if(a==='close'){resume();return}
 if(a==='sound'||a==='motion'||a==='language'){
  if(a==='language')lang=1-lang;else if(a==='motion')reduced=!reduced;else {quiet=!quiet;sound.hush();if(!quiet){sound.unlock();sound.play('glass')}}
  if(a==='language')clearToast();
  common();save();if(active)active.layout();else lobby();if(showing)showMenu(showing);return
 }
 if(a==='pause'||a==='about'||a==='index'||a==='help'){showMenu(a);return}
 if(dialogue.open)resume();
 if(a==='home'){lobby();return}if(a==='train'||a==='chair'){enter(a);return}
 if(a==='again'||a==='restart'){active.jump(a==='again'?0:mode==='train'?rt.i:hs.i,true);return}
 active?.act(a);
}
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2,Math.sqrt(2600000/W/H));
 stage.width=Math.round(W*D);stage.height=Math.round(H*D);ctx.setTransform(D,0,0,D,0,0);
 active?.resize?.()
}
function animate(t){
 requestAnimationFrame(animate);let dt=lastTime?clamp((t-lastTime)/1000,0,.065):0;lastTime=t;
 if(dialogue.open||document.hidden||!active)return;
 clock+=dt;if(clock>lastNote&&lastNote)clearToast();
 active.tick(dt);sound.tick(dt)
}
function followRoute(){
 const story=location.hash.slice(1);
 if(dialogue.open)resume();
 if(story==='chair'||story==='train')enter(story);
 else if(mode!=='home')lobby()
}
function boot(){
 readProgress();resize();lobby();$('wait').innerHTML='';addEventListener('resize',resize);addEventListener('hashchange',followRoute);followRoute();
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  let act=b.dataset.do,byKey=e.detail===0;
  command(act);
  if(byKey&&!b.isConnected&&!dialogue.open){
   const controls=[...document.querySelectorAll('main button[data-do]')];
   const next=controls.find(el=>el.dataset.do===act)||document.querySelector('.dock .act,.palette .active,.finale .act,.cover');
   next?.focus({preventScroll:true})
  }
 });
 dialogue.addEventListener('cancel',e=>{e.preventDefault();resume()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!dialogue.open)showMenu('pause')});
 document.addEventListener('pointerdown',e=>{
  if(!active||dialogue.open||e.button>0)return;
  sound.unlock();let el=e.target.closest('button');
  const hold=el?.dataset.hold;if(hold){e.preventDefault();stage.setPointerCapture(e.pointerId);held.set(e.pointerId,hold);keys.add(hold);return}
  if(e.target!==stage&&!el?.classList.contains('draggable'))return;
  e.preventDefault();stage.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,id:e.pointerId,from:el?.dataset.do};
  active.down?.(drag)
 });
 document.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  drag.x=e.clientX;drag.y=e.clientY;active?.move?.(drag,dx,dy)
 });
 function up(e){let h=held.get(e.pointerId);held.delete(e.pointerId);if(h&&![...held.values()].includes(h))keys.delete(h);
 if(drag&&drag.id===e.pointerId){active?.up?.(drag,Math.hypot(drag.x-drag.x0,drag.y-drag.y0)<7);drag=null;save()}}
 document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);document.addEventListener('lostpointercapture',up);
 addEventListener('blur',()=>{held.clear();keys.clear();drag=null;save()});addEventListener('pagehide',save);
 addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  let k=e.key.toLowerCase();
  if(dialogue.open){if(k==='p'&&showing==='pause')resume();return}
  let hold=e.target.closest('button')?.dataset.hold;
  if(hold&&['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)keys.add(hold);held.set(k,hold);return}
  if(k===' '&&e.target.closest('button')&&e.target.matches(':focus-visible'))return;
  if(k==='m'){if(!e.repeat)command('sound');return}if(!active)return;
  if(['p','b','escape','?'].includes(k)){if(!e.repeat)command(k==='b'?'index':k==='?'?'help':'pause');return}
  if(k===' '||k.startsWith('arrow'))e.preventDefault();
  keys.add(k);sound.unlock();if(!e.repeat)active.key?.(k)
 });
 addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys.delete(k);if(held.has(k))up({pointerId:k})});
 requestAnimationFrame(animate)
}
async function startGame(){
 const copies=keysArt.map(async k=>{let im=new Image;im.src=tex(k);await im.decode();art[k]=im});
 let b=window.INLINE?.model;
 let buf=b?Promise.resolve(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer):fetch('assets/studio.bin').then(r=>r.arrayBuffer());
 await Promise.all([...copies,buf.then(t=>model=t)]);boot()
}
startGame().catch(e=>{console.error(e);$('wait').innerHTML='<div class="caption">Could not open the artwork. Open the complete HTML file.<br>無法載入畫作，請開啟完整版 HTML 檔案。</div>'})
