"use strict";
const sound=(()=>{
 let ac,master,noise,echo,buses=[],last='',note=0,foot=0,melody=0,bird=0;
 function unlock(){
  if(quiet||!window.AudioContext)return;
  if(ac){master.gain.value=.42;if(ac.state==='suspended')ac.resume().catch(()=>{});return}
  try{
   ac=new AudioContext();master=ac.createGain();master.gain.value=.42;master.connect(ac.destination);
   echo=ac.createDelay();echo.delayTime.value=.27;let feedback=ac.createGain();feedback.gain.value=.21;echo.connect(feedback);feedback.connect(echo);feedback.connect(master);
   noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);let arr=noise.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=2*Math.random()-1;
  }catch{ac=null}
 }
 function beep(f,d,v=0.2,start=0,kind='sine',end=1,at=.015){
  if(!ac||quiet||!noise)return;master.gain.value=.42;
  let a=ac.currentTime+start,g=ac.createGain(),n;
  if(kind==='air'){n=ac.createBufferSource();n.buffer=noise;n.loop=true;let b=ac.createBiquadFilter();b.type='bandpass';b.frequency.setValueAtTime(f,a);b.frequency.exponentialRampToValueAtTime(f*end,a+d);b.Q.value=1.6;n.connect(b);b.connect(g)}
  else{n=ac.createOscillator();n.type=kind;n.frequency.setValueAtTime(f,a);n.frequency.exponentialRampToValueAtTime(f*end,a+d);n.connect(g)}
  g.gain.setValueAtTime(.00001,a);g.gain.linearRampToValueAtTime(v,a+Math.min(d*.32,at));g.gain.exponentialRampToValueAtTime(.00001,a+d);
  g.connect(master);if(kind!=='air')g.connect(echo);n.start(a);n.stop(a+d+.01);buses.push(n);n.onended=()=>{let i=buses.indexOf(n);if(i>=0)buses.splice(i,1);n.disconnect();g.disconnect()}
 }
 function play(k){
  if(!ac||quiet)return;
  if(k==='glass'||k==='find'||k==='enter'){let f=k==='find'?523.25:k==='enter'?220:392;[1,1.5,2,3].forEach((v,j)=>beep(f*v,2.35-j*.13,.20/(1+j),j*.104))}
  if(k==='paint'){beep(1350,.37,.44,0,'air',.44);beep(590,.41,.2,.25,'air',1.9)}
  if(k==='wood'){beep(195,.22,.27,0,'triangle',.68);beep(520,.17,.48,0,'air',.55);beep(315,.27,.13,.08,'sine',.78)}
  if(k==='whistle'){for(let f of [415,622])beep(f,1.67,.06,.05,'triangle',.975,.25);beep(840,2,.22,0,'air',.8,.23)}
 }
 function hush(){if(master)master.gain.value=0;for(let b of buses){try{b.stop()}catch{}}last='';melody=1;note=0;foot=.25;bird=0}
 function tick(dt){
  if(!ac||quiet)return;
  let train=mode==='train',a=train?route[rt.i].art:'room',r=train&&rail.phase==='rail',walk=train&&rail.moving,night=train?['cafe','rhone','night'].includes(a):hs.i===3||(!hs.chores.includes(0)&&hs.i===0);
  let area=r?'rails':a+(train?rail.phase:hs.i===5?'studio'+hs.studio.weather:hs.i);
  if(last!==area){last=area;note=0;melody=.55;foot=.1;bird=.2;if(r)play('whistle')}
  if((foot-=dt)<0){
   if(r){beep(90,.19,.31,0,'triangle',.64);beep(640,.143,.55,0,'air',.48);beep(465,.19,.41,.116,'air',.52);foot=.39}
   else if(walk||train&&rail.phase==='museum'&&rail.time<4||!train&&hs.i===2&&note<2){beep(205,.21,.16,0,'triangle',.45);beep(555,.29,.6,.03,'air',.54);foot=.52}
  }
  if((bird-=dt)<0){
   let wet=a==='hague'||a==='rhone'||!train&&hs.i===5&&hs.studio.weather===2;
   if(wet||r){beep(wet?880:330,3.8,.17,0,'air',.38,.72);beep(wet?1700:730,2.4,.068,.68,'air',.76,.78)}
   else if(a==='potatoes'){beep(340,.3,.075);beep(220,.07,.09,.41,'air')}
   else if(a==='paris'){beep(265,.64,.032,0,'triangle',.61);beep(310,.3,.02,.63,'sine',1.07)}
   else if(a==='house'||night||!train){for(let j=0;j<5;j++)beep(4950,.093,.045,j*.14,'air',.92)}
   else {beep(230,3.4,.18,0,'air',1.43,.72);if(a!=='crows'){beep(2350,.24,.052,.31,'sine',1.4);beep(2950,.17,.045,.58,'sine',.85)}}
   bird=wet?1.4:1.9+Math.random()*1.7;
  }
  if((melody-=dt)<0){
   let seq=night?[0,7,12,10,5,3,-2,7]:[0,7,14,16,12,7,9,4,0,2,7,14];
   let root=train?[98,110,130.81,146.83,146.83,123.47,110,110,73.42,98][rt.i]:[110,146.83,130.81,82.41,98,110][hs.i];
   let f=root*Math.pow(2,seq[note%seq.length]/12);
   if(note%4===0){beep(root,6,.108,0,'triangle',1,.88);beep(root*1.502,6,.073,.08,'sine',1,1)}
   beep(f*2,2.9,.108,0,'sine',1,.065);beep(f*3.01,2.3,.031,.02,'sine');beep(f*4,1.7,.023);
   melody=(r?.77:night?1.46:1.1)*[1,.5,1,1.5,1,1,2,1][note++%8]
  }
 }
 return{unlock,hush,play,tick}
})();
