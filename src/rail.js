"use strict";
// A shallow relief at the far end of each walk. The horizon has a different
// distance to the camera than the street, the surf and the near furrows.
function makeRelief(){
 let T=THREE,renderer;
 try{renderer=new T.WebGLRenderer({antialias:false,alpha:false})}catch{return null}
 let U={pic:{value:null},time:{value:0},artId:{value:0},horizon:{value:.5},step:{value:0},pan:{value:0},power:{value:0},look:{value:0},extent:{value:new T.Vector2()},view:{value:new T.Vector2()}};
 let m=new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 p;uniform float step,pan,horizon;void main(){p=position.xy*.5+.5;float ground=smoothstep(.0,.82,horizon+.2-uv.y);float z=1.-ground*step*.12; gl_Position=vec4(position.x-pan*.061*ground,position.y-.08*ground*step,0.,z);}',
 fragmentShader:'varying vec2 p;uniform sampler2D pic;uniform vec2 view,extent;uniform float time,artId,step,pan,power,look,horizon;\n'+
 'void main(){vec2 q=(p-.5)*view+vec2(.5,.5);q.x+=pan*min(.19,(1.-min(1.,view.x))*.45+.03);q.y+=look;float t=time;float air=smoothstep(horizon,horizon+.18,q.y);float floorW=1.-smoothstep(horizon-.18,horizon,q.y);'+
 'if(artId==7.){vec2 d=q-vec2(.498,.613);float l=length(d);float a=.026*sin(t*.54+l*18.)*air*exp(-l*2.3);q+=vec2(d.y,-d.x)*a;}'+
 'if(artId==9.||artId==0.){float a=sin(q.y*310.+t*2.+sin(q.x*32.+q.y*71.))*cos(167.*q.y-t*1.5);float surf=artId==0.?smoothstep(.31,.42,q.y)*(1.-smoothstep(.32,.61,q.y))*.25:floorW;q+=vec2(a*.004,cos(q.x*28.+q.y*62.+t)*.0018)*surf;}'+
 'if(artId==6.||artId==8.||artId==2.)q.x+=floorW*.0033*sin(q.x*14.+t*2.5+q.y*28.);'+
 'if(artId==7.)q=.5+(q-.5)*.94;vec2 b=clamp(q,.001,.999);float e=length(q-b);b-=sign(q-b)*pow(abs(q-b),vec2(.85))*.17;b=clamp(b,.002,.998);vec3 col=texture2D(pic,b).rgb;'+
 'if(artId==4.&&e>.0){vec2 g=vec2(.019+abs(sin(q.y*3.+e*2.))*.023,.31+abs(sin(q.y*.83+e*.14))*.26);vec3 paint=texture2D(pic,g).rgb;float grain=texture2D(pic,fract(q*vec2(1.5,1.2))).g;col=mix(col,paint*.74+vec3(.195,.174,.102)+(grain-.45)*.099,smoothstep(.0,.073,e));}'+
 'vec3 n=texture2D(pic,b+extent*vec2(.64,-.91)).rgb;vec3 s=texture2D(pic,b-extent*vec2(.64,-.91)).rgb;float r=dot(n-s,vec3(.28,.57,.15));col=col*(1.+r*(.22+power*.52));float light=dot(col,vec3(.29,.53,.18));col=mix(vec3(light),col,.87+power*.3);'+
 'if(artId==1.)col*=1.23+.047*sin(7.*t)+.038*sin(15.*t);if(artId==9.||artId==7.||artId==5.)col+=max(col-.64,vec3(0.))*(.27+.19*sin(t*2.+b.x*183.));'+
 'col*=1.-smoothstep(0.,.29,e)*(artId==4.?.19:.47);gl_FragColor=vec4(col,1.);}'});
 let plane=new T.Mesh(new T.PlaneGeometry(2.38,2.38,14,48),m);plane.frustumCulled=false;
 let cam=new T.Camera(),last;
 return (f,i,d,x,focus,tm,power)=>{
  let im=art[f.art],aspect=W/H/(im.width/im.height);
  let cw=Math.round(W*D*.95),ch=Math.round(H*D*.95);
  if(renderer.domElement.width!==cw||renderer.domElement.height!==ch)renderer.setSize(cw,ch,false);
  if(last!==im){U.pic.value?.dispose();let tex=new T.Texture(im);tex.needsUpdate=true;U.pic.value=tex;last=im}
  let v=(i===7?.893:.956)-.175*d,fit=Math.pow(aspect,aspect>1?(i===4?.79:i===5?.48:i===7?.08:aspect>1.7?.42:.27):.12);
  let sy=fit/Math.max(1,aspect)*v,sx=sy*aspect;
  let h=[.57,.54,.5,.54,.55,.46,.49,.43,.54,.55][i];
  U.extent.value.set(1/im.width,1/im.height);U.view.value.set(sx,sy);U.power.value=power;U.step.value=d;U.pan.value=x;U.time.value=tm;U.artId.value=i;U.horizon.value=h;
  U.look.value=clamp(([.47,.52,.53,.57,.48+.09*d,.47+.17*d,.49,.56,.48,.51][i]-.5),Math.min(0,(sy-1)/2),Math.max(0,(1-sy)/2));
  renderer.render(plane,cam);ctx.drawImage(renderer.domElement,0,0,W,H)
 }
}
function vignette(g,w,h,opacity=.48){
 let color=g.createRadialGradient(w*.5,h*.46,Math.min(w,h)*.21,w*.5,h*.48,Math.hypot(w,h)*.56);
 color.addColorStop(0,'rgba(3,13,24,0)');color.addColorStop(1,'rgba(3,13,24,'+opacity+')');g.fillStyle=color;g.fillRect(0,0,w,h)
}
function mount(g,img,cx,cy,w,h){
 let k=Math.min(w/img.width,h/img.height),a=img.width*k,b=img.height*k,x=cx-a*.5,y=cy-b*.5;
 g.save();g.shadowColor='#06090b95';g.shadowBlur=32;g.shadowOffsetY=12;
 g.fillStyle='#45341b';g.fillRect(x-12,y-12,a+24,b+24);g.shadowColor='transparent';
 for(let i=11;i>=1;i--){g.strokeStyle=['#211c16','#cd9d4c','#846331','#fff2ad','#987142','#ba8348'][i%6];g.strokeRect(x-i,y-i,a+2*i,b+2*i)}
 g.drawImage(img,x,y,a,b);g.restore()
}
function brushItem(g,type,x,y,r=1){
 g.save();g.translate(x,y);g.scale(r,r);g.lineJoin='round';g.lineCap='round';
 const gold='#ffc134',dark='#252a31',milk='#fff4c6',blue='#306eae';
 function path(d,c,outline=dark,s=2){let p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(outline){g.lineWidth=s;g.strokeStyle=outline;g.stroke(p)}}
 function circle(x,y,r,c){g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()}
 if(type==='reed'){
  for(let i=-2;i<=2;i++){g.save();g.rotate(.22*i);path('M1 18 Q-1 0 0 -19',null,'#52451e',2.5);path('M0 -8 Q-7 -20 0 -26 Q7 -19 0 -8',gold,'#92410a',1.4);path('M0 14Q-10 5 -8 -4 Q-1 2 1 10','#879e42','#434424',1.1);g.restore()}
  path('M-7 8L5 11 M-6 11L6 8',null,milk)
 }else if(type==='letter'){
  g.rotate(-.27);path('M-23 -14L20 -15L23 13L-22 15Z','#edcb83');
  path('M-22 14L-2 -1L22 13Z','#f6dca4');path('M-23 -14L0 4L20 -15Z',milk);
  circle(0,2,5,'#7a3020');circle(-1,1,3,'#e75028')
 }else if(['yellow','blue'].includes(type)){
  g.rotate(.56);path('M-11 21L-9 -11 L-4 -15L-4 -21L4 -21L5 -15L9 -11L11 21Z',milk);path('M-9 -6H9L10 9H-10Z',type==='yellow'?gold:blue);path('M-5 -23H5V-17H-5Z',dark);path('M-12 21H12M-8 14L-1 16',null,'#897350')
 }else if(type==='cup'){
  path('M-25 5Q0 1 25 5Q20 18 0 16Q-20 17 -25 5Z','#75c6d4');path('M10 -6 C34 -13 24 6 11 5',null,dark,6);path('M10 -6 C34 -13 24 6 11 5',null,milk,3);
  path('M-16 -12L16 -12Q15 11 0 10Q-14 12 -16 -12Z',milk);path('M-17 -11Q-2 -17 16 -11Q0 -6 -17 -11','#5e381b');path('M-15 -6Q0 0 15 -6',null,blue,3)
 }else if(type==='flower'){
  for(let i=0;i<18;i++){g.rotate(tau/18);path('M-4 -7Q-6 -17 0 -24Q6 -15 3 -7',i%2?'#ffb612':'#ffe153','#985018',1)}
  circle(0,0,11,'#5e3916');for(let i=0;i<29;i++)circle(8*Math.cos(i*2.4)*i/29,8*Math.sin(i*2.4)*i/29,1.31,i%2?gold:'#ae6726')
 }else if(type==='swirl'){
  for(let i=0;i<3;i++){g.rotate(2.094);path('M0 0C-12 -11 12 -26 17 -8C3 -16 0 0 0 0',blue,milk,2)}
 }else{path('M0 -26L5 -6L17 -15L10 -4L25 0L7 5L12 14L4 9L0 26L-5 8L-15 16L-8 4L-25 0L-7 -5L-13 -15L-4 -8 Z',gold,milk,1.4);circle(0,0,6,milk)}
 g.restore()
}
const rail=(()=>{
 const g=ctx;
 let phase,tm=0,auto=false,moving=false,fx=0,guide=false,flight=0,prev,wind=0,scenery=[],relief,frameTime=0,oldD=0;
 const f=()=>route[rt.i],caught=()=>rt.found.includes(rt.i),aligned=()=>rt.framed.includes(rt.i);
 const introScene=i=>route[i].rail?'rail':'step';
 function start(){auto=false;guide=false;prev=null;relief??=makeRelief();go(rt.finished?'museum':rt.ending?'river':rt.d>0?'walk':introScene(rt.i));if(rt.finished)tm=6}
 function go(p){
   phase=p;tm=0;fx=0;flight=0;frameTime=0;moving=false;guide=false;wind=0;
   if(!rt.seen.includes(rt.i))rt.seen.push(rt.i);
   if(p==='walk'){scenery=plants(rt.i);if(!rt.d)rt.d=.002}
   clearToast();layout();save()
 }
 function jump(i,replay=false){
  if(!route[i])return;auto=false;rt.i=i;rt.d=0;rt.x=0;rt.ending=false;rt.finished=false;prev=null;go(introScene(i))
 }
 function depart(){
  if(rt.i===route.length-1){rt.ending=true;go('river');return}
  prev=f().art;rt.i++;rt.d=0;rt.x=0;go(introScene(rt.i))
 }
 function layout(){
  $('pins').innerHTML='';let e=f(),heading=bar(T(e.title),T(e.place)+'　·　'+e.year+(rt.i===9?L('　/　Memory','　/　回憶'):''));
  if(phase==='rail'||phase==='step'){
   ui('<div class="dock">'+line((phase==='rail'?L('Next stop','下一站'):rt.i===9?L('A memory','回憶'):L('On foot','步行'))+'　·　'+e.year)+'<div style="font:clamp(24px,4.5vw,56px)/1.08 var(--serif)">'+T(e.place)+'</div></div>'+small('arrive',L('Step inside','走進畫中'),'next','skip'));return
  }
  if(phase==='river'||phase==='reveal'){
   ui(phase==='river'?'<div class="dock">'+btn('see',L('Look into the water','望向水面'),'eye','act')+'</div>':'');return
  }
  if(phase==='museum'){
   ui('<button id="label" data-do="portrait" hidden>'+icon('eye')+L('Self-Portrait · 1889','自畫像 · 1889')+'</button><div class="finale" id="closing">'+line('1853　·　1890')+'<h2>'+L('Vincent van Gogh','文森・梵谷')+'</h2><p>'+L('“The sight of the stars always makes me dream.”','「每當仰望群星，我總會做起夢來。」')+' <small>— '+L('To Theo, July 1888','致西奧，1888 年 7 月')+'</small></p><div class="row">'+btn('index',L('Journal','手札'),'book','pill')+btn('souvenir',L('Keep the journey','收藏旅程'),'save','act')+small('again',L('Replay','重玩'),'retry')+small('chair',L('The Other Chair','對面的椅子'),'next')+'</div></div>');return
  }
  if(!caught())$('pins').innerHTML=pin('find',-100,-100,T(e.item),'<span></span>','relic');
  ui(heading+'<div id="sight" class="stagehint" hidden></div><div class="rail-meter">'+icon('star')+rt.found.length+'/10　'+icon('frame')+rt.framed.length+'/10</div><div class="dock"><div class="caption" id="cue"></div><div class="row compact">'+
   small('',L('Look left','向左看'),'left').replace('data-do=""','data-hold="arrowleft"')+
   small('focus',L('Find the original view','找到原作視角'),'frame',guide?'active':'')+
   btn('',L('Hold to walk','按住前行'),'walk','act').replace('data-do=""','data-hold="arrowup"')+
   small('auto',auto?L('Stop walking','停止前進'):L('Auto walk','自動行走'),auto?'pause':'play',auto?'active':'')+
   small('',L('Look right','向右看'),'right').replace('data-do=""','data-hold="arrowright"')+
   '</div></div><div class="track" id="progress"></div>')
 }
 function act(a){
  if(a==='arrive'&&(phase==='step'||phase==='rail')){go('walk');return}
  if(a==='see'){go('reveal');sound.play('find');return}
  if(a.startsWith('ride-')){jump(+a.slice(5));return}
  if(a==='reflect'){rt.i=9;rt.ending=true;rt.finished=false;go('river');return}
  if(a==='portrait'){
   modal('portrait',L('Vincent van Gogh','文森・梵谷'),'<img class="print" src="'+tex('face')+'" alt="'+L('Self-Portrait, 1889','自畫像，1889')+'"><p>'+L('A Dutch painter, born in 1853. The sea you walked beside and the fields you crossed are eight years apart. In between, Vincent wrote to his brother Theo about the ordinary things he wanted to paint.','荷蘭畫家梵谷生於 1853 年。你走過的海岸和麥田，畫於相隔八年的時空。這些年裡，他在給弟弟西奧的信中，寫下那些想畫的平凡事物。')+'</p><p>'+L('In July 1888 he imagined taking a train to a town on a map and wondered about travelling to a star. Your train has been following that thought.','1888 年 7 月，他從搭火車前往地圖上的小鎮，聯想到人能否也這樣抵達一顆星。你的列車，也沿著這個念頭前行。')+'</p><p class="fine">'+L('Letter 638 to Theo · Arles, July 1888','致西奧第 638 封信 · 亞爾，1888 年 7 月')+'</p>'+btn('close',L('Return to the gallery','回到展廳'),'back','act'));return
  }
  if(a==='souvenir'){ticket();return}
  if(a.startsWith('view-')){let i=+a.slice(5);modal('painting',T(route[i].title),'<img class="print" src="'+tex(route[i].art)+'"><p>'+T(route[i].place)+' · '+route[i].year+'</p>'+(rt.found.includes(i)?'<p><i>'+T(route[i].note)+'</i></p>':'')+'<div class="row">'+btn('index',L('Journal','手札'),'book','tonal')+btn('ride-'+i,L('Revisit','重訪'),'walk','act')+'</div>');return}
  if(phase!=='walk')return;
  if(a==='find'&&!caught()){
   rt.found.push(rt.i);flight=1;sound.play('find');layout();save();toast(T(f().note),5.8)
  }
  if(a==='auto'){auto=!auto;guide=false;layout()}
  if(a==='focus'){guide=true;auto=false;layout()}
 }
 function journal(){
  modal('index',L('Field journal','旅行手札'),'<p class="fine">'+L('Select a place to travel. Open a framed work to read the note you found. The unsigned fragments are original fiction.','選擇地點即可旅行。開啟已取景的畫作可讀取找到的手札。未署名的片段皆為本作虛構。')+'</p><div class="chrono">'+route.map((e,i)=>'<div class="row" style="margin:0;flex-wrap:nowrap"><button style="flex:1" aria-current="'+(rt.i===i)+'" data-do="ride-'+i+'"><img src="'+tex(e.art)+'" alt=""><span><small>'+T(e.place)+' · '+e.year+'</small>'+T(e.title)+'</span><i>'+(rt.found.includes(i)?'✦':'')+'</i></button>'+small('view-'+i,T(e.title)+' · '+L('View','欣賞'),rt.framed.includes(i)?'frame':'eye')+'</div>').join('')+'</div><div class="row">'+btn('reflect',L('Walk to the river','走向河岸'),'next','act')+btn('souvenir',L('Keep a print','收藏旅程'),'save','tonal')+'</div>')
 }
 function key(k){if(k==='e'&&phase==='walk')act('find');if(k==='f')act('focus');if(k===' ')act(phase==='river'?'see':phase==='walk'?'auto':phase==='step'||phase==='rail'?'arrive':'');}
 function move(v,dx,dy){if(phase==='walk'){if(guide){guide=false;layout()}rt.x=clamp(rt.x-dx*2.8/W,-1,1);rt.d=clamp(rt.d-dy*.48/H,.002,1)}}
 function up(v,tapped){if(tapped&&phase==='river')act('see')}
 function plants(i){
  const random=seed(8551+i);let list=[];
  for(let k=0;k<380;k++)list.push({s:random()<.5?1:-1,x:.34+random()*1.7,z:.01+random()*4.1,h:(.12+.34*random()),n:random()});
  return list.sort((a,b)=>b.z-a.z)
 }
 function foreground(i,t,d,x){
  const mid=W*.5,HZ=H*(i===0?.59:i===8?.43:.53);
  if([0,2,3,6,7,8,9].includes(i)){
   let dark=i===7||i===9,shore=i===0||i===9,field=i===6||i===8,small=i===3||i===2;
   let a=field?['#ab591d','#ec9b26','#ffd44a','#fbeb99','#787122','#ccb530']:dark?['#152338','#0f2730','#123b46','#40604b','#4a6854']:['#42361e','#51542a','#a78e45','#84711c','#e8c879'];
   g.lineCap='round';
   for(let k of scenery){
    let z=k.z-d*2.05;if(z<.14||z>2.14)continue;
    let sc=H*.57/z,px=mid+(k.x*k.s*(small?1.4:1)*Math.max(1,W/H*.85)-x*.19)*sc,py=HZ+sc*.83,r=k.h*sc*(field?1:small?.6:1.32);
    if(px< -70||px>W+70||py-r>H+10)continue;
    let vx=r*(.096*Math.sin(t*1.75+px/W*6+k.n*2)+.21*k.s+(field?.12:0));
    g.globalAlpha=smooth(2.14,1.55,z)*(small?.78:1);
    g.strokeStyle=a[Math.floor(k.n*a.length)];g.lineWidth=clamp(sc*.012,1.6,6);
    g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px,py-r*.69,px+vx,py-r);g.stroke();
    g.save();g.translate(px+vx,py-r);g.rotate(.17+vx/r*1.5);g.lineWidth=1.3;
    if(field){
     for(let j=0;j<8;j++){g.fillStyle=a[(j+Math.floor(k.n*6))%4];g.beginPath();g.ellipse((j%2-.5)*r*.037,-r*.028*j,r*.023,r*.055,j%2?.55:-.54,0,tau);g.fill()}
     g.strokeStyle='#ffe79c';g.beginPath();g.moveTo(0,-r*.22);g.lineTo(0,-r*.38);g.stroke()
    }else if(shore||k.n<.7){
     g.strokeStyle=a[dark?1:0];g.lineWidth=clamp(.032*r,2,8);g.beginPath();g.moveTo(0,0);g.lineTo(0,-r*.115);g.stroke()
    }else {
     for(let j=0;j<8;j++){g.rotate(tau/8);g.fillStyle=dark?'#9ea64e':k.n>.9?'#c54b32':'#fff4ba';g.fillRect(-2,1,3,r*.064)}
    }g.restore()
   }g.globalAlpha=1;
  }
  if(i===8||i===0){
   g.lineCap='round';
   for(let k=0;k<(i===8?12:4);k++){
    let j=(k*.217+t*.023+d*.12)%1,u=W*j,y=H*(.24+.052*Math.sin(k*17.5+j*3)),z=(1+(k%3)*.62)*W*.0044,flap=Math.sin(t*5+k*14)*z*.8;
    g.strokeStyle=i===8?'#111b2c':'#f7e3ae';g.lineWidth=.65+z*.137;g.beginPath();g.moveTo(u-z*1.4,y-flap);g.quadraticCurveTo(u-z*.6,y-z*.9,u,y);g.quadraticCurveTo(u+z*.8,y-z*.66,u+z*1.4,y-flap);g.stroke()
   }
  }
  if([1,3,4,5,7,9].includes(i)){
   g.globalCompositeOperation='screen';
   for(let k=0;k<47;k++){
    let fx=(Math.sin(k*78.52)*.46+.5)*W-(x*.07*W)*(k%5),fy=(2+k*.618-t*.019*(k%4))%1*H;
    let l=1+Math.cos(t*1.8+k);glow(g,fx,fy,4+4*l,'#ffbc42',l*.31);
    g.fillStyle='#ffd474ae';g.fillRect(fx,fy,1.1*l,1.25*l)
   }
   g.globalCompositeOperation='source-over';
  }
 }
 function walk(dt){
  let e=f(),i=rt.i,k=(...arr)=>arr.some(k=>keys.has(k));
  let dx=(+k('d','arrowright')-k('a','arrowleft')),dy=+k('w','arrowup')-k('s','arrowdown');
  if(dx||dy){let refresh=guide||dy&&auto;guide=false;if(dy)auto=false;if(refresh)layout()}
  let pace=(auto?.052:dy*.119),goal=.5;
  if(guide){pace=clamp((goal-rt.d)*1.9,-.34,.34);rt.x=mix(rt.x,e.aim,1-Math.exp(-dt*5))}
  if(frameTime>0){frameTime-=dt;pace=0}
  moving=Math.abs(pace)>.012;
  rt.d=clamp(rt.d+pace*dt,.002,1);
  rt.x=clamp(rt.x+dx*dt*.98,-1,1);
  if(Math.abs(oldD-rt.d)>.063){save();oldD=rt.d}
  let d=rt.d,x=rt.x;
  let near=Math.abs(x-e.aim)<.097&&Math.abs(d-goal)<.119;
  if(near&&!aligned()){rt.framed.push(i);sound.play('glass');frameTime=1.7;layout();save()}
  if(near&&guide){guide=false;rt.d=goal;rt.x=e.aim;frameTime=1.8;layout()}
  if(d>=1){depart();return}
  fx=mix(fx,near?1:0,1-Math.exp(-dt*(reduced?30:4.7)));
  let w=reduced?0:dt*((i===7||i===9)&&caught()?.28:1);wind+=w;
  let t=wind;
  if(relief)relief(e,i,d,x,fx,t,.16+.25*(rt.found.includes(3)+rt.found.includes(5))+(caught()?.22:0)+fx*.22);
  else cover(g,art[e.art],0,0,W,H,.5+x*.4,.5,1.07+d*.22);
  foreground(i,t,d,x);vignette(g,W,H,.28);
  if(fx>.01){
   g.save();g.globalAlpha=fx;g.fillStyle='#051420c7';g.fillRect(0,0,W,H);
   mount(g,art[e.art],W*.5,H*.50,W*.84,H*.61);g.restore()
  }
  let px=W*clamp(e.x-x*.135+(d-.42)*(e.x-.5)*.54,.115,.875);
  let py=H*clamp(e.y+(d-.35)*.18,.31,.708)+Math.sin(t*2)*4;
  let p=$('pins').firstChild;
  if(!caught()||flight>0){
   let jump=1-flight;if(caught()){px=mix(px,isPhone()?W*.4:W*.08,jump);py=mix(py,isPhone()?139:H*.91,jump);flight=reduced?0:Math.max(0,flight-dt*1.35)}
   g.save();g.globalAlpha=(caught()?flight:1)*(.98-.73*fx);
   glow(g,px,py,57,'#ffd668',.83);brushItem(g,e.type,px,py,W<610?.79:.96);g.restore();
   if(p)movePin(p,px,py)
  }
  let sight=$('sight'),target=Math.abs(d-goal)<.152&&fx<.4;
  sight.hidden=!target;
  if(target){let tx=W*.5+clamp((e.aim-x)*.32,-.41,.41)*W;
   g.save();g.translate(tx,H*.51);g.rotate(Math.PI/4);g.fillStyle='#ffe290';g.shadowBlur=8;g.shadowColor='#122130';g.fillRect(-6,-6,12,12);g.restore()}
  let msg=fx>.5?L('The whole canvas','完整畫作'):guide?L('Finding the painter’s viewpoint…','尋找畫家的視角…'):target?L('Look '+(x>e.aim?'left':'right')+' to centre the diamond.',(x>e.aim?'向左看':'向右看')+'，讓菱形對準取景框。'):
  !caught()&&d<.23?L('Collect · '+T(e.item)+'　 E','收藏 · '+T(e.item)+'　 E'):d>.79?(i===9?L('Walk to the water','走到水邊'):L('Walk through the canvas','穿過畫布的邊緣')):!moving&&d<.36?L('Hold ↑ to walk, or press Play.','按住 ↑ 前行，或按播放。'):'';
  if($('cue').textContent!==msg)$('cue').textContent=msg;
  $('progress').style.width=((rt.i+d)*10)+'%'
 }
 function passing(i,x){
  const u=Math.max(1,H/630),a=H*.68+Math.sin(i*2)*13;
  g.save();g.translate(x,a);g.scale(u,u);
  if(i%3===0){
   g.lineCap='round';g.strokeStyle='#291e1b';g.lineWidth=10;g.beginPath();g.moveTo(2,190);g.lineTo(-4,-276);g.stroke();
   g.strokeStyle='#8e6435';g.lineWidth=2;g.beginPath();g.moveTo(5,84);g.lineTo(-.5,-275);g.stroke();
   for(let y of [-229,-258]){
    g.fillStyle='#60442b';g.fillRect(-38,y,68,7);g.fillStyle='#957145';g.fillRect(-37,y,67,1.5);
    for(let h of [-29,-16,1,16]){g.fillStyle='#719193';g.fillRect(h,y-8,6,8);g.fillStyle='#d5ba82';g.fillRect(h,y-10,5,3)}
   }
  }else{
   let Rand=seed(i+94),h=116+Rand()*136;
   g.fillStyle='#112c29';g.beginPath();g.moveTo(0,65);
   for(let s of [-1,1]){
    for(let j=0;j<=22;j++){let v=(s<0?j:22-j)/22;g.lineTo(s*(7+Rand()*10+21*Math.sin(Math.pow(v,.7)*Math.PI)),55-v*h)}
   }g.fill();
   g.lineCap='round';
   for(let j=0;j<380;j++){
    let v=Rand(),f=Rand(),p=(f-.5)*(10+48*Math.sin(Math.pow(v,.78)*Math.PI)),y=58-v*h;
    g.strokeStyle=(f>.63?['#435829','#59672c','#304b3d','#172b26','#727533']:['#0b2328','#203e2d','#162c30','#153335','#2b4831'])[j%5];
    g.lineWidth=1+Rand()*4;
    g.beginPath();g.moveTo(p,y);g.quadraticCurveTo(p+Math.sin(v*19)*6+p*.26,y-9,p+Rand()*6,y-7-Rand()*23);g.stroke()
   }
  }g.restore()
 }
 function between(){
  let dest=f().art,windowed=phase==='rail',v=clamp(tm/(reduced?.86:windowed?6.3:2.8)),w=reduced?0:v;
  let from=art[prev||(rt.i?route[rt.i-1].art:'hague')];
  let destScene=windowed?[art.hague,art.hague,art.paris,art.house,null,null,art.wheat,null,art.hill][rt.i]:art[dest];
  g.save();
  // Walk through the vanishing point. The advancing edge is built of
  // short overlapping bristle marks, anchored to the preceding canvas.
  if(!windowed&&!reduced){
   let u=smooth(.05,.93,w);
   let focus=({4:[.48,.62],5:[.49,.4],7:[.58,.42],9:[.57,.54]})[rt.i]||[.5,.5];
   const x=focus[0]*W,y=focus[1]*H,r=Math.hypot(W,H)*.78*u;
   cover(g,from,0,0,W,H,focus[0],focus[1],1.19+w*w*1.64);
   if(r>0){
    g.save();g.beginPath();
    for(let i=0;i<220;i++){
     const a=i/220*tau,dist=r*(1+.024*Math.sin(31*a)+.07*Math.cos(5*a+2*w)+.04*Math.sin(8*a+w));
     g.lineTo(x+Math.cos(a)*dist,y+Math.sin(a)*dist*.95)
    }
    g.closePath();g.clip();
    cover(g,destScene,0,0,W,H,.5,.5,1.15-.15*u);g.restore();
    g.lineCap='round';const random=seed(52+rt.i);
    for(let j=0;j<460;j++){
     const a=random()*tau,d=r*(.963+random()*.14+.065*Math.cos(a*5+2*w)+.041*Math.sin(8*a+w));
     const len=.02+random()*.074;
     g.strokeStyle=['#fff5cc','#ffbd36','#2168a6','#1a3f59','#ffde7f'][j%5];
     g.globalAlpha=Math.sin(Math.PI*u)*random()*.83;
     g.lineWidth=1+random()*Math.min(W,H)*.008;
     g.beginPath();g.moveTo(x+d*Math.cos(a),y+.95*d*Math.sin(a));
     g.quadraticCurveTo(x+d*Math.cos(a+len),y+.95*d*Math.sin(a+len),x+d*1.02*Math.cos(a+2*len),y+.95*d*1.02*Math.sin(a+2*len));g.stroke()
    }
   }
  }else{
   cover(g,from,0,0,W,H,.26+w*.66,.48,1+w*.52);
   g.globalAlpha=smooth(.08,.65,v);
   cover(g,destScene,0,0,W,H,1-w,.52,1+(1-w)*.37);
  }
  g.globalAlpha=1;
  if(windowed){
   g.save();g.globalAlpha=(1-smooth(.72,.94,v))*(reduced?0:1);
   g.fillStyle=grad(g,0,H*.66,0,H,'#c5903500','#8b8125','#25351b');g.fillRect(0,H*.66,W,H*.34);
   let speed=1-(1-w)**1.46;
   for(let i=-3;i<16;i+=3){
    let x=W*(i*.42+.4-speed*4.32),a=H*.68+Math.sin(i*2)*13-265*Math.max(1,H/630);
    if(x>W+30||x+W*1.26<0)continue;
    g.lineWidth=1.5;g.strokeStyle='#171317be';
    for(let n of [0,11,26]){g.beginPath();g.moveTo(x,a+n);g.quadraticCurveTo(x+W*.63,a+H*.103+n,x+1.26*W,a+n+Math.sin((i+3)*2)*13-Math.sin(i*2)*13);g.stroke()}
   }
   for(let i=0;i<13;i++){let x=W*(i*.42+.4-speed*4.32);if(x> -130&&x<W+130)passing(i,x)}
   g.lineWidth=H*.007;g.strokeStyle='#403220';g.beginPath();g.moveTo(0,H*.79);g.lineTo(W,H*.79);g.stroke();
   for(let j=0;j<410;j++){
    let px=W*((j*.08637+10-speed*8.2)%1),r=H*(.05+(j%6)*.021);
    g.fillStyle=['#4a381e','#5e5321','#93902a','#aea540','#e6b841'][j%5];g.beginPath();g.moveTo(px,H*.936);g.lineTo(px+H*.043,H*.924-r);g.lineTo(px+H*.017,H*.962);g.fill()
   }
   g.restore();
   let zoom=1+smooth(.74,.99,w)*.65;
   g.translate(W*.5,H*.5+(reduced?0:Math.sin(tm*27)*(1-v)*1.5));g.scale(zoom,zoom);g.drawImage(art.window,-W*.5,-H*.5,W,H)
  }
  g.restore();vignette(g,W,H,.3);
  let reveal=smooth(windowed?.84:.65,1,v);
  if(reveal>0&&relief){g.save();g.globalAlpha=reveal;relief(f(),rt.i,0,0,0,0,.18);g.restore()}
  if(v===1)go('walk')
 }
 function finale(){
  let m=phase==='museum',reveal=m?1:phase==='river'?0:smooth(0,reduced?.45:4.2,tm),t=reduced?0:tm;
  if(!m){
   let h=H*.72;
   cover(g,art.rhone,0,0,W,H,.5,.77,1.26);
   for(let j=0;j<94;j++){
    let y=H*(.46+j/176),s=Math.sin(j*2+t*1.7)*W*.009;
    for(let k=0;k<5;k++){
     let cx=W*((.16+k*.192)+Math.cos(k*1.5)*.026)+s;
     g.fillStyle='rgba(255,212,90,'+(.16+.155*Math.cos(t*2+k+j*.76))+')';
     g.fillRect(cx-W*.02,y,W*(.025+Math.cos(j*1.65+k)*.023),2)
    }
   }
   if(reveal){
    g.fillStyle='rgba(4,18,30,'+reveal*.65+')';g.fillRect(0,0,W,H);
    let w=h*art.hat.width/art.hat.height;
    if(w>W*.79){h*=W*.79/w;w=W*.79}
    g.save();g.globalAlpha=reveal;
    let im=art.hat;
    // A stationary painted self-portrait meets the receding water on the bank.
    const left=(W-w)*.5,top=(H-h)*.5;
    glow(g,W*.5,H*.48,h*.74,'#ffe199',.28);
    g.shadowColor='#061927ca';g.shadowBlur=44;
    g.drawImage(im,left,top,w,h);
    g.shadowBlur=0;
    if(!reduced&&reveal<.995){
     g.globalAlpha=Math.sin(Math.PI*reveal)*.79;
     const r=seed(73);
     for(let j=0;j<500;j++){
      const y0=r(),x0=r(),dw=w*(.025+r()*.17),dh=h*(.002+.008*r());
      const delta=1-smooth(.0,.78,reveal);
      if(Math.abs(y0-.5)<reveal*.43)continue;
      const xx=left+x0*w+delta*w*.076*Math.sin(y0*49+t*1.61),yy=top+y0*h;
      g.fillStyle=['#152a46','#223e5c','#255576','#c99c4e','#d6b56b','#294662'][j%6];
      g.fillRect(xx-dw*.5,yy,dw,dh)
     }
    }
    g.restore();
    g.save();g.strokeStyle='#fdd88e';g.globalAlpha=reveal;
    for(let j=0;j<12;j++){g.globalAlpha=(1-reveal)*.72;g.lineWidth=1.6;g.beginPath();g.ellipse(W*.5,H*.54,w*(.08+j*.062+reveal*.2),h*(.025+j*.048),0,0,tau);g.stroke()}
    g.restore()
   }
   if(phase==='reveal'&&tm>(reduced?1.8:6)){rt.finished=true;go('museum')}
  }else {
   let v=smooth(.08,reduced?.45:3.6,tm),k=mix(1.03,.45,reduced?1:v),y=mix(.5,H<520?.323:.367,reduced?1:v);
   g.fillStyle=grad(g,0,0,0,H,'#453726','#8c7a56','#615547');g.fillRect(0,0,W,H);
   let floor=H*(reduced?.73:1.27-v*.54);
   g.fillStyle=grad(g,0,floor,0,H,'#33241c','#936442');g.fillRect(0,floor,W,H-floor);
   g.strokeStyle='#392921';g.lineWidth=6;g.beginPath();g.moveTo(0,floor);g.lineTo(W,floor);g.stroke();
   for(let j=-10;j<=10;j++){g.lineWidth=1;g.beginPath();g.moveTo(W*.5+j*W*.066,floor);g.lineTo(W*.5+j*W*.118,H);g.stroke()}
   let offset=Math.max(H*.92,W*.43)*k*1.7;
   for(let i=-1;i<=1;i++){
    let x=W*.5+i*offset;
    glow(g,x,H*y,H*.63,'#ffedbb',.46);
    mount(g,i===0?art.face:i>0?art.crows:art.night,x,H*y,i?H*k*1.25:W*.78,H*k);
    if(i){g.fillStyle='#dbcba2';g.fillRect(x-H*.04,H*(y+k*.5)+22,H*.08,H*.023)}
   }
   if($('label')){
    let plaque=$('label');plaque.hidden=v<.93;
    plaque.style.top=Math.min(H*(y+k*.5)+12,H-$('closing').offsetHeight+(H<540?4:34))+'px'
   }
   if($('closing')){$('closing').style.opacity=smooth(.47,.96,v);$('closing').style.visibility=v<.5?'hidden':'visible'}
   if(v<1&&!reduced){g.globalAlpha=1-smooth(0,.42,v);g.fillStyle='#06182b';g.fillRect(0,0,W,H);contain(g,art.hat,0,(y-k*.36)*H,W,k*H*.72);g.globalAlpha=1}
  }vignette(g,W,H,.38)
 }
 function ticket(){
  let c=surface(1560,2020),a=c.getContext('2d');a.fillStyle='#f7edd2';a.fillRect(0,0,c.width,c.height);
  a.textAlign='center';a.fillStyle='#192f43';a.strokeStyle='#aa7e3c';a.lineWidth=2;a.strokeRect(38,38,1484,1944);
  a.font='30px Georgia';a.fillText(L('M E E T I N G    T H E    W O R K S     ·     I I I','與作品相遇　·　第三卷'),780,116);
  a.font='italic 92px Georgia';a.fillText(L('The Yellow Train','黃色列車'),780,224);
  route.forEach((e,i)=>{
   let x=100+694*(i%2),y=298+310*Math.floor(i/2);let seen=rt.seen.includes(i);
   a.globalAlpha=seen?1:.17;cover(a,art[e.art],x,y,662,211);
   a.globalAlpha=1;a.fillStyle='#142b40';a.font='32px Georgia';a.fillText(T(e.title)+'  ·  '+e.year,x+331,y+254,597);
   if(rt.found.includes(i))brushItem(a,e.type,x+622,y+171,1.32);
   if(rt.framed.includes(i)){a.lineWidth=7;a.strokeStyle='#f5c860';a.strokeRect(x+5,y+5,652,201)}
  });
  a.font='italic 34px Georgia';a.fillText('Vincent van Gogh   ·   1882 – 1890     /     Jolly Chubby Studio',780,1925);
  printModal(c,'The-Yellow-Train',L('A ticket to keep','可以帶走的車票'),L('Gold edges mark the views you framed.','金邊標示你曾對準的畫作。'))
 }
 function tick(dt){tm+=dt;if(phase==='rail'||phase==='step')between();else if(phase==='walk')walk(dt);else finale()}
 return {start,layout,act,jump,tick,journal,key,move,up,get phase(){return phase},get time(){return tm},get moving(){return moving}}
})();
