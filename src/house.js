"use strict";
// Furniture from artwork/make.py. Coordinates, per-face pigment and geometry
// are retained separately so the player can change the light and seating.
function readStudio(T,bin){
 const d=new DataView(bin),out={};let i=0;
 const byte=()=>d.getUint8(i++),u16=()=>{i+=2;return d.getUint16(i-2,true)},s16=()=>{i+=2;return d.getInt16(i-2,true)},word=n=>Array.from({length:n},()=>String.fromCharCode(byte())).join('');
 if(word(4)!=='ARL1')throw Error('Invalid furniture data');
 while(i<d.byteLength){
  let id=word(byte()),ng=byte(),v=[],c=[];
  for(let j=0;j<ng;j++){
   let rgb=[byte()/255,byte()/255,byte()/255],n=u16(),m=u16(),pts=Array.from({length:n*3},()=>s16()/12000);
   for(let h=0;h<m;h++){let o=u16()*3;v.push(pts[o],pts[o+1],pts[o+2]);c.push(...rgb)}
  }
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();out[id]=geo;
 }
 return out
}
const atelier=(()=>{
 const T=THREE;
 let gpu,canvas,models,cam,world,target,renderQuad,flat,post,trs,flowers,objects3,ready=false,floralKey;
 const texes={},base=new T.BoxGeometry(1,1,1).toNonIndexed(),paintings={},cast=[];
 const palette={pale:0x729bac,floor:0xcd6334,navy:0x153758,trim:0x286696,gold:0xe49c2e,bone:0xffdd8c,brick:0xa44428};
 const U={weather:{value:0},sun:{value:.5},flame:{value:0},tint:{value:new T.Vector3(1,1,1)},lamp:{value:new T.Vector3()},t:{value:0},brush:{value:0},shade:{value:0},fibres:{value:null},wallTint:{value:new T.Vector3(1,1,1)}};
 const vertex=`attribute vec3 color;
 varying vec3 P,N,C,L;varying vec2 st;
 uniform vec3 ink;
 void main(){
  vec4 p=modelMatrix*vec4(position,1.); P=p.xyz;L=position;
  N=mat3(modelMatrix)*normal;C=color+ink;st=uv;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`;
 const frag=`varying vec3 P,N,C,L; varying vec2 st;
 uniform float weather,t,sun,flame,brush,shade,kind;
 uniform sampler2D fibres,photo;uniform vec3 tint,lamp,wallTint;
 void main(){
   vec3 n=normalize(N);if(dot(n,cameraPosition-P)<0.)n=-n;
   vec3 color=C;
   if(kind>0.5&&kind<1.5)color=texture2D(photo,st).rgb;
   if(kind>1.5&&kind<2.5){
     vec2 uv=vec2(.5+(st.x-.5)*(weather>0.? .59:1.),st.y);
     vec3 yard=texture2D(photo,uv).rgb*mix(vec3(.32,.47,.63),vec3(1.15),sun);
     if(weather>0.){
       bool rain=weather==2.;
       vec2 p=rain?st*vec2(55.,9.):st*vec2(11.,16.);
       if(rain)p.x-=st.y*13.;
       p.y+=rain?t*5.2:weather==3.?t*1.2:0.;
       vec2 cell=floor(p);
       vec2 n=fract(sin(vec2(dot(cell,vec2(51.5,13.9)),dot(cell,vec2(19.3,49.5))))*4313.75);
       vec2 d=fract(p)-.15-n*.7;
       if(rain){
         yard=mix(yard,vec3(.16,.43,.70),.44)+.38*(1.-smoothstep(.03,.084,length(d*vec2(1.,.24))))*n.y;
       }else if(weather==1.){
         yard+=vec3(1.,.83,.49)*smoothstep(.64,1.,n.x)*(.75+.25*sin(t*1.9+cell.y))*exp(-28.*length(d));
       }else{
         d.x+=.1*cos(t+cell.y);
         yard=mix(yard,vec3(1.,.84,.72),smoothstep(.34,.5,n.x)*(1.-smoothstep(.06,.095,length(d*vec2(1.,.6)))));
       }
     }
     gl_FragColor=vec4(yard,1.);return;
   }
   if(kind>2.5&&kind<3.5)color*=wallTint;
   vec3 a=abs(n);vec2 uv=a.x>.68?P.zy:(a.y>.68?P.xz:P.xy);
   vec2 grainUV=uv;
   if(kind<.5)grainUV=L.xy+L.z*vec2(.53,.71);
   vec4 scratch=texture2D(fibres,grainUV*vec2(.79,1.2));
   vec4 flecks=texture2D(fibres,grainUV.yx*vec2(.28,.85));
   float tooth=(scratch.x-.5)*.58+(scratch.y-.5)*.32+(flecks.z-.5)*.46;
   color=mix(color,color*(1.+tooth*.9)+vec3(.01,.02,.053)*tooth,brush*.73+.27);
   vec3 warm=vec3(1.,.78,.38);
   vec3 ray=normalize(vec3(-.97,1.05,.49));
   vec3 delta=lamp-P;
   float dist=length(delta);
   float glow=flame*(.9+.04*sin(t*4.)+.028*sin(t*13.))/(.38+dist*dist);
   float fire=glow*(.27+.8*max(0.,dot(n,normalize(delta))));
   float facing=max(dot(n,ray),0.);
   float rim=1.-max(0.,dot(n,normalize(cameraPosition-P)));
   float lit=.54+.46*facing+.12*n.y+.08*n.z;
   float pane=0.;
   if(kind>2.5&&kind<5.5){
     vec3 q=P+vec3(-.92,1.,.55)*P.x;
     vec2 v=vec2(P.x-.49*P.y-.35*P.z,P.z-.35*P.x-.4*P.y);
     pane=smoothstep(-.92,-.86,v.x)*(1.-smoothstep(.63,.72,v.x))*smoothstep(.22,.25,abs(v.x+.22))*(.73+.27*scratch.x);
     pane+=.37*smoothstep(1.,1.05,v.x)*(1.-smoothstep(1.44,1.48,v.x));
   }
   float bottom=1.-smoothstep(.0,.59,max(P.y,0.));
   if(kind>2.5&&kind<3.5)color*=1.-.38*bottom;
   if(kind>3.5&&kind<4.5){
     float occ=exp(-dot(P.xz,P.xz)*3.)*.28*shade;
     color*=1.-occ-.17*smoothstep(1.7,2.4,abs(P.x));
   }
   vec3 day=(color*(lit*vec3(1.04,1.02,.98))+vec3(.015,.044,.11)*(1.-facing)+vec3(.24,.165,.065)*pane)*tint;
   vec3 night=color*vec3(.35,.465,.71)*(.72+facing*.26)+vec3(.005,.034,.085);
   vec3 result=mix(night,day,sun)+(color*warm+vec3(.22,.09,.015))*fire;
   result+=vec3(.05,.096,.106)*rim*rim;
   if(kind>5.5)result+=color*.23;
   gl_FragColor=vec4(result,1.);
 }`;
 const finish=`varying vec2 p;
 uniform sampler2D paper,scene;uniform vec2 res;uniform float brush;
 float luma(vec3 c){return dot(c,vec3(.29,.56,.15));}
 vec3 read(vec2 q){return texture2D(scene,q).rgb;}
 void main(){
  vec2 du=vec2(1./res.x,0.),dv=vec2(0.,1./res.y);float sz=max(1.,res.y/840.);
  vec3 tooth=texture2D(paper,p*res/(vec2(580.,580.)*sz)).rgb;
  vec3 ink=texture2D(paper,p.yx*res.yx/(vec2(710.,560.)*sz)).rgb;
  vec2 q=p+(tooth.rg-.5)*sz*(.4+brush*4.5)/res;
  vec3 v=read(q);vec3 h=read(q+du*1.4*sz)-read(q-du*1.4*sz);
  vec3 j=read(q+dv*1.4*sz)-read(q-dv*1.4*sz);
  float line=smoothstep(.13,.61,length(h)+length(j));
  vec2 drift=vec2(luma(j),-luma(h))+.02*vec2(1.,.55*sin(22.*p.x+24.*p.y)+ink.b);
  vec2 dir=normalize(drift)*sz/res;
  vec3 dab=(read(q+dir*2.)+read(q-dir*2.)+read(q+dir*4.)+read(q-dir*4.))*.25;
  vec3 col=mix(v,dab,brush*.39);
  col*=.987+brush*((tooth.r-.5)*.36+(ink.b-.5)*.29);
  col=mix(col,mix(col,vec3(.017,.053,.112),.82),line*(.14+.71*brush));
  float val=luma(col);
  col=mix(vec3(val),col,1.12+brush*.23);
  col+=brush*.13*(tooth.b-.5);
  col*=1.-.48*dot(p-.5,p-.5);
  gl_FragColor=vec4(col,1.);
 }`;
 function fibre(){
  let rand=seed(847),s=surface(512,512),g=s.getContext('2d');
  g.fillStyle='#808080';g.fillRect(0,0,512,512);g.lineCap='round';
  for(let i=0;i<9700;i++){
   let x=rand()*512,y=rand()*512,r=rand()*25+3,b=rand()*98+80;
   let a=rand()*.41+.72*Math.sin(x*.01227+Math.sin(y*.02454)*2.8)+.61*Math.cos(y*.01227);
   for(let offsetX of [0,x<33?512:x>479?-512:0]){
    for(let offsetY of [0,y<33?512:y>479?-512:0]){
     g.save();g.translate(x+offsetX,y+offsetY);g.rotate(a);g.globalAlpha=.72;
     g.lineWidth=1.8+rand()*4;g.strokeStyle='rgb('+b+','+(rand()*150+57)+','+(200-b*.61)+')';
     g.beginPath();g.moveTo(-r/2,0);g.quadraticCurveTo(0,-1.6,r/2,0);g.stroke();
     g.strokeStyle=rand()>.48?'#e5dbaf':'#263a54';g.lineWidth=.7;g.translate(0,-1);g.stroke();g.restore();
     if(!offsetY&&y>=33&&y<=479)break
    }if(!offsetX&&x>=33&&x<=479)break
   }
  }
  let map=new T.CanvasTexture(s);map.wrapS=map.wrapT=T.RepeatWrapping;return map
 }
 function paint(k){if(k?.isTexture)return k;if(!texes[k]){let t=new T.Texture(art[k]);t.needsUpdate=true;texes[k]=t}return texes[k]}
 let materials={};
 function mat(c=0,k=0,im=null){
  let id=[c,k,im?.isTexture?im.uuid:im].join('-');if(!materials[id]){
   materials[id]=new T.ShaderMaterial({uniforms:{...U,kind:{value:k},ink:{value:new T.Color(c)},photo:{value:im?paint(im):null}},side:T.DoubleSide,vertexShader:vertex,fragmentShader:frag});materials[id].defaultAttributeValues.color=[0,0,0]
  }
  return materials[id]
 }
 function node(parent,x=0,y=0,z=0,a=0,o=new T.Group()){
  o.position.set(x,y,z);o.rotation.y=a;parent.add(o);return o
 }
 function modelObj(parent,k,x=0,y=0,z=0,a=0,s=1){let ob=node(parent,x,y,z,a,new T.Mesh(models[k],mat()));ob.scale.setScalar(s);return ob}
 function box(p,c,x,y,z,w,h,d,k=0){let b=node(p,x,y,z,0,new T.Mesh(base,mat(c,k)));b.scale.set(w,h,d);return b}
 const rectGeo=new T.PlaneGeometry(1,1);
 function rect(p,img,x,y,z,w,h,a=0,k=1){
  let m=mat(0,k,img);let q=node(p,x,y,z,a,new T.Mesh(rectGeo,m));q.scale.set(w,h,1);return q
 }
 function frame(p,img,x,y,z,w,h,a=0,light=false){
  let n=node(p,x,y,z,a);
  box(n,0x613516,0,0,0,w+.078,h+.078,.043);
  box(n,0xe2a23f,0,0,.022,w+.058,h+.058,.017);
  box(n,0x3d291d,0,0,.032,w+.019,h+.019,.014);rect(n,img,0,0,.044,w,h,0,light?2:1);return n
 }
 let shadeMap;
 function shadow(p,x,y,z,w,d,a=.65){
  if(!shadeMap){let c=surface(100,100),g=c.getContext('2d');let gr=g.createRadialGradient(50,50,0,50,50,50);gr.addColorStop(0,'#0d1626');gr.addColorStop(.52,'#12172e9a');gr.addColorStop(1,'#180f2400');g.fillStyle=gr;g.fillRect(0,0,100,100);shadeMap=new T.CanvasTexture(c)}
  let o=node(p,x,y,z,0,new T.Mesh(rectGeo,new T.MeshBasicMaterial({map:shadeMap,transparent:true,opacity:a,depthWrite:false})));o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);return o
 }
 function seat(p,key,x,y,z,a){
  let c=node(p,x,y,z,a);modelObj(c,key);shadow(c,.06,.013,-.026,1.17,.84,.74);
  for(let i of [-1,1])for(let j of [-1,1])shadow(c,i*.254,.015,j*.226,.16,.12,.85);
  shadow(c,.23,.012,-.19,1.32,.58,.38).rotation.z=.27;return c
 }
 function architecture(){
  let room=node(world),r=seed(6234),back=-2.32;
  box(room,0x482c25,0,-.038,0,5.1,.064,8,4);
  for(let i=0;i<12;i++)for(let j=0;j<13;j++){
   let tile=box(room,[0xd96f39,0xb95631,0xd07b3d,0xc65f3d,0xc26b38][Math.floor(r()*5)],(i-5.5)*.41,0,j*.53-2.13,.404,.012,.524,4);
   tile.rotation.y=.01*(r()-.5)
  }
  box(room,0x244373,0,3.48,0,5,.1,7,3);
  for(let s of [-1,1]){
   box(room,palette.pale,2.48*s,1.7,0,.09,3.6,7,3);box(room,0x26547b,2.416*s,.10,0,.05,.194,7);
   let door=node(room,2.41*s,0,1.09,-s*1.57);
   box(door,0x398095,0,1.19,0,1.04,2.43,.065);
   for(let i of [0,1]){box(door,0x214e69,0,.63+1.14*i,.038,.82,.99,.044);box(door,0x32789c,0,.63+1.14*i,.066,.745,.914,.035)}
   for(let j of [-1,1])box(door,0x296686,j*.547,1.21,0,.085,2.48,.126);
   box(door,0x286284,0,2.431,0,1.19,.085,.131);
   box(door,0xeab142,.412,1.05,.115,.09,.065,.085)
  }
  const X=-.42,Y=1.74;
  box(room,0x80aec4,0,.502,back,5,.995,.11,3);
  box(room,0x80aec4,0,3.02,back,5,1.07,.11,3);
  box(room,0x80aec4,-1.81,Y,back,1.38,1.505,.11,3);
  box(room,0x80aec4,1.39,Y,back,2.216,1.505,.11,3);
  box(room,0x225570,0,.102,back+.08,5,.188,.08);
  let landscape=rect(room,'hill',X,1.67,back-.24,2.87,2.32,0,2);
  for(let s of [-1,0,1]){
   box(room,0x206856,X+s*.739,Y,back+.085,s?.091:.046,1.602,.109);
   box(room,0x347454,X,Y+s*.78,back+.081,1.57,s?.086:.035,.102);
   if(s)box(room,0xbac65d,X+s*.692,Y,back+.124,.018,1.443,.028)
  }
  box(room,0xe3a142,X,.944,back+.163,1.65,.075,.317);
  let shutters=[-1,1].map(s=>{let a=node(room,X+s*.7,Y,back+.176);modelObj(a,'shutter',-s*.35,0,0);return a});
  let bed=node(room,1.526,0,-.86,-.035);modelObj(bed,'bed');shadow(bed,0,.012,0,2.13,3.41);
  let bare=modelObj(bed,'wrinkle'),linen=modelObj(bed,'duvet');
  let table=modelObj(room,'table',-1.84,0,-1.35,.2);shadow(room,-1.77,.012,-1.22,1.97,1.36);
  modelObj(room,'pitcher',-1.92,.835,-1.48);modelObj(room,'cup',-2.1,.835,-1.26);
  modelObj(room,'book',-1.59,.836,-1.24,.14);
  let lamp=modelObj(room,'candle',-1.74,.835,-1.38);
  let picture=frame(room,'sower',1.52,2.043,back+.082,.783,.598);
  frame(room,'almond',2.4,2.2,-1.42,.88,.71,-Math.PI/2);
  frame(room,'sunflowers',2.4,2.09,-.52,.47,.608,-Math.PI/2);
  frame(room,'rhone',-2.41,1.83,-1.16,.92,.7,Math.PI/2);
  // A rail of wooden pegs with a straw hat.
  box(room,0x794127,1.44,1.47,-2.216,1.15,.09,.063);
  for(let i=0;i<5;i++)box(room,0xe49d25,1+i*.224,1.48,-2.132,.038,.043,.17);
  let hat=node(room,1.269,1.407,-2.076);
  for(let [rh,y,r,c] of [[.22,.01,.016,0xe3a618],[.136,.086,.128,0xf3b431],[.14,.038,.035,0x98461c]]){
   let obj=node(hat,0,0,y,0,new T.Mesh(new T.CylinderGeometry(rh,rh,r,32).toNonIndexed(),mat(c)));obj.rotation.x=Math.PI/2
  }
  let chair=seat(room,'guest',-.46,0,-.61,.21),mine=seat(room,'rush',-1.83,0,.15,1.24);
  let gift=node(chair,0,.499,0);modelObj(gift,'book',-.066,0,.001,-.22);modelObj(gift,'book',-.065,.054,.005,.16,.95);modelObj(gift,'candle',.116,0,-.03);
  let easels=node(room),cards=[];
  for(let s of [-1,1]){
   let stand=node(easels,s*.669,0,.048,-s*.23);modelObj(stand,'easel');shadow(stand,0,.014,0,1.176,.746);
   let q=rect(stand,s<0?'sunflowers':'artist',0,1.1,.16,.86,.71);cards.push(q)
  }
  let bowl=node(room,-1.56,.84,-1.47);
  return {room,shutters,bed,linen,bare,chair,gift,lamp,mine,picture,easels,cards,bowl,landscape}
 }
 function makePetals(kind,index){
  const rand=seed(index*28+kind*436+19),pos=[],col=[];
  const c=new T.Color;
  function face(a,b,d,shade){pos.push(...a,...b,...d);c.setHex(shade);for(let j=0;j<3;j++)col.push(c.r,c.g,c.b)}
  const list=kind===0?[0xfec515,0xffdc24,0xffa12d,0xffee75]:kind===1?[0xff9f1b,0xe26811,0xef7d24,0xd4701c]:[0xce8a24,0xe0a01b,0xba6721,0xf2aa14];
  for(let k=0;k<41;k++){
   const a=k*2.39996,r=(.101+rand()*.039)*(k<22?1:.91),wid=.092+rand()*.17,dip=kind===2?.079:.015;
   let p=(r,b,z)=>[r*Math.sin(b),r*Math.cos(b)-dip*(r/.125)**2,z],base=p(.036,a,0),tip=p(r,a+rand()*.31-.15,.01+rand()*.03),left=p(r*.728,a+wid,.022),right=p(r*.79,a-wid*.68,.026),top=p(r*.72,a,.045);
   let n=(rand()*4)|0;
   face(base,left,top,list[n]);face(base,top,right,list[(n+1)%4]);face(left,tip,top,list[n]);face(top,tip,right,list[(n+1)%4])
  }
  for(let i=0;i<250;i++){
   let a=i*2.4,r=.065*Math.sqrt(i/250),x=r*Math.cos(a),y=r*Math.sin(a),z=.042+.012*(1-r/.061);
   face([x-.008,y-.005,z],[x+.008,y-.002,z],[x,y+.011,z+.006],(r>.054?[0xcc6817,0xffb324,0x956315]:[0x573313,0x7f4814,0x924622,0x422c19,0x8f6215])[(rand()*(r>.054?3:5))|0])
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();return geo
 }
 const petalGeo={},stem=new T.CylinderGeometry(.006,.009,1,8).toNonIndexed(),leaf=new T.SphereGeometry(1,9,6).toNonIndexed();
 function bouquet(root,items){
  root.clear();modelObj(root,'vase');shadow(root,0,.006,0,.6,.46);let tops=[];
  items.forEach(({x,y,kind},i)=>{
   let k=kind+':'+i;
   if(!petalGeo[k])petalGeo[k]=makePetals(kind,i);
   let top=node(root,x,y,.077+.075*Math.sin(i*7.2),x*1.14,new T.Mesh(petalGeo[k],mat()));
   top.rotation.x=kind===2?.63:.18*Math.cos(i*4);top.scale.setScalar(.82+.24*Math.sin(i*3.75+1));
   let start=new T.Vector3(x*.095,.389,0),v=top.position.clone().sub(start);
   let branch=new T.Mesh(stem,mat(i%2?0x67803a:0x436025));root.add(branch);branch.scale.y=v.length();branch.position.copy(start.clone().addScaledVector(v,.5));branch.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
   let a=new T.Mesh(leaf,mat(i%2?0x79852d:0x436f3c));root.add(a);a.position.copy(start.lerp(top.position,.44));a.position.x+=(i%2?.052:-.052);a.scale.set(.082,.026,.009);a.rotation.z=i%2?-.58:.68;
   tops.push(top)
  });return tops
 }
 function makeNook(){
  const nook=node(world),rand=seed(43);
  box(nook,0x509da0,0,1.44,-.666,18,7,.08,3);
  box(nook,0xa64922,0,0,0,18,.008,10,4);
  for(let i=-4;i<=4;i++)for(let j=-2;j<7;j++){
   box(nook,[0xca622d,0xcf7043,0xc15a33,0xe57639][Math.floor(rand()*4)],i*.423,.004,.222+j*.403,.419,.006,.397,4)
  }
  box(nook,0x265876,0,.065,-.607,18,.125,.066);
  box(nook,0x45907f,1.08,1.348,-.615,.865,2.68,.057);
  for(let a of [.63,1.13,1.53])box(nook,0x1d7566,a,1.35,-.556,.052,2.68,.085);
  let windowFrame=node(nook);
  let scene=rect(windowFrame,'hill',-.978,1.386,-.615,.97,1.52,0,2);
  for(let x of [-1.46,-.972,-.489])box(windowFrame,0x236044,x,1.386,-.588,.058,1.59,.08);
  for(let y of [.639,1.42,2.106])box(windowFrame,0x3d774c,-.978,y,-.58,1,.056,.079);
  box(windowFrame,0xe2ad58,-.978,.612,-.53,1.12,.046,.148);
  let chairs=['rush','guest','blue'].map(k=>seat(nook,k,0,0,0,0));
  let studioItems=node(nook,0,.496,0);
  return {nook,chairs,studioItems,scene,windowFrame}
 }
 function makeStill(){
  let still=node(world);
  box(still,0xffdc62,0,1.5,-.61,14,6,.09,3);
  box(still,0xd4932a,0,-.06,0,14,.12,6,4);
  let jug=node(still);return {still,jug}
 }
 function init(){
  if(ready)return;
  canvas=document.createElement('canvas');canvas.id='room';$('app').prepend(canvas);
  gpu=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  U.fibres.value=fibre();models=readStudio(T,model);
  world=new T.Scene();world.background=new T.Color(0x20455a);
  cam=new T.PerspectiveCamera(48,1,.045,30);
  target=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  post=new T.ShaderMaterial({uniforms:{paper:U.fibres,scene:{value:target.texture},brush:U.brush,res:{value:new T.Vector2()}},depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 p; void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:finish});
  renderQuad=new T.Mesh(new T.PlaneGeometry(2,2),post);renderQuad.frustumCulled=false;flat=new T.Camera();
  trs={...architecture(),...makeNook(),...makeStill()};ready=true
 }
 // The left easel retains the player's actual bouquet across chapters and reloads.
 function paintFlowers(){
  const stamp=JSON.stringify([hs.flowers,hs.backdrop]);
  if(stamp===floralKey)return;
  let b=trs;
  b.room.visible=false;b.still.visible=true;
  const snapshot=draw({yaw:0,zoom:0,rise:0,backdrop:hs.backdrop||0,pigment:1},900,1100,true,1);
  art.bouquet??=surface(900,1100);
  art.bouquet.getContext('2d').drawImage(snapshot,0,0);
  paint('bouquet').needsUpdate=true;
  b.room.visible=true;b.still.visible=false;floralKey=stamp
 }
 function easels(b){
   paintFlowers();
   const imgs=[['bouquet','artist'],['wheat','sower'],['night','rhone']][hs.pair];
   for(let j=0;j<2;j++){
    let im=art[imgs[j]],scale=Math.min(.858/im.width,.709/im.height);
    const q=b.cards[j];q.material=mat(0,1,imgs[j]);
    q.scale.set(im.width*scale,im.height*scale,1)
   }
 }
 function sync(){
  let a=hs.studio,b=trs;
  b.room.visible=[0,2].includes(hs.i);
  b.nook.visible=!b.room.visible&&hs.i!==1;
  b.still.visible=hs.i===1;
  b.easels.visible=hs.i===2;
  b.gift.visible=hs.i===2;b.bowl.visible=hs.i===2;
  b.lamp.visible=hs.i===0&&!hs.chores.includes(0);
  b.linen.visible=hs.i!==0||hs.chores.includes(1);b.bare.visible=!b.linen.visible;
  b.picture.visible=hs.i!==0||hs.chores.includes(2);
  b.mine.visible=hs.i!==2;
  b.chair.position.x=hs.i===2?1.88:hs.chores.includes(3)?-.22:-1.18;
  b.chair.position.z=hs.i===2?.91:hs.chores.includes(3)?-.68:.28;
  b.chair.rotation.y=hs.chores.includes(3)?.39:1.5;

  if(hs.i===1||hs.i===2){flowers=bouquet(b.jug,hs.flowers);bouquet(b.bowl,hs.flowers);b.bowl.scale.setScalar(.65)}
  if(hs.i===2)easels(b);
  b.studioItems.clear();objects3=[];
  let kind=hs.i===3?1:hs.i===4?0:a.chair;
  b.chairs.forEach((c,j)=>c.visible=kind===j);
  let items=hs.i===3?(hs.choice===2?[]:[{name:'book',x:-.072,z:.002,a:-.25},{name:'candle',x:.116,z:-.013,a:0}]):hs.i===4?[{name:'pipe',x:-.035,z:0,a:-.36}]:a.items;
  for(let q of items){
   const scale=hs.i===5?propRadius(q,items.length)/footprint[q.name]:1;
   const ob=modelObj(b.studioItems,q.name,q.x,.002,q.z,q.a,scale);
   objects3.push(ob);
   shadow(b.studioItems,q.x,.001,q.z,.318*scale,.233*scale,.71);
  }
  if(hs.i===3&&hs.choice!==2)modelObj(b.studioItems,'book',-.086,.059,.007,.085,.88);
  b.scene.material=mat(0,2,['hill','night','wheat','almond'][hs.i===5?a.weather:hs.i===3?1:0]);
 }
 function project(x,y,z,w=W,h=H){let p=new T.Vector3(x,y,z).project(cam);return [(p.x+1)*.5*w,(1-p.y)*.5*h]}
 function position(m,dx=0,dy=0,dz=0){let v=m.localToWorld(new T.Vector3(dx,dy,dz));return project(v.x,v.y,v.z)}
 function intersect(x,y,st){
  let p=new T.Vector3((x/W)*2-1,1-(y/H)*2,.5).unproject(cam),v=p.sub(cam.position).normalize();
  let d=(st?.498-cam.position.y:.07-cam.position.z)/(st?v.y:v.z);
  return cam.position.clone().addScaledVector(v,d)
 }
 function focus(){
  if(hs.i===0)return [[-.414,1.79,-2],[1.61,.69,-.14],[1.61,1.98,-2.22],[-1.18,1.06,.28]].map(o=>project(...o));
  if(hs.i===1)return flowers.map(m=>position(m));
  if(hs.i===2)return trs.cards.map(m=>position(m));
  return objects3.map(m=>position(m,0,.052,0))
 }
 function draw(s,w,h,out=false,i=hs.i){
  let b=trs,a=hs.studio,asp=w/h,portrait=asp<.85,small=!out&&H<490,day=a.light,st=i===5;
  if(canvas.width!==w||canvas.height!==h){gpu.setSize(w,h,false);target.setSize(w,h);post.uniforms.res.value.set(w,h)}
  U.t.value=reduced?0:clock;U.weather.value=st?a.weather:0;
  b.windowFrame.position.x=st?.247:0;U.brush.value=out?1:s.pigment;U.shade.value=+(b.nook.visible);
  U.wallTint.value.set(1,1,1);U.tint.value.set(1,1,1);
  U.flame.value=0;U.sun.value=1;
  cam.aspect=asp;cam.clearViewOffset();
  function camera(pos,goal,view,shift=0){
   cam.fov=view;cam.position.set(...pos);cam.lookAt(...goal);cam.updateProjectionMatrix();
   if(shift)cam.setViewOffset(w,h,0,Math.floor(h*shift),w,h)
  }
  if(i===0||i===2){
   let opening=i===2?1:s.open;
   b.shutters.forEach((m,j)=>m.rotation.y=(j===0?-1:1)*opening*2.17);
   U.sun.value=.13+opening*.87;U.flame.value=.86*(1-opening);
   U.lamp.value.set(-1.74,1.14,-1.38);
   let z=i===2?2.33:3.19;
   let dist=portrait?(i===2?1.22:1.43):0;
   camera([s.yaw*.89,1.47+s.rise,z+dist-s.zoom],[s.yaw*.32,i===2?1.01:1.20,-.94],portrait?(i===2?78:91):i===2?45:49,portrait?.008:.015);
  }else{
   let dr=s.yaw,hi=s.rise;
   if(i===1){
    U.wallTint.value.set(...[[.98,1.04,1.24],[.32,.79,2.82],[.48,.53,2.42]][s.backdrop]);
    camera([dr*.65,.83+hi,2.29-s.zoom],[0,.58,0],out?40:portrait?61:43,out?0:small?.055:.04)
   }else{
    let angle=i===3?.53:i===4?-.49:a.yaw;angle+=st?0:dr*.42;
    let radius=out?2.09:portrait?2.20:1.95;radius-=s.zoom*.46;
    let offset=out?0:st?(small?.114:portrait?.083:.078):(portrait?.005:.022);
    let mid=.571;camera([Math.sin(angle)*radius,(st?1.39:1.14)+hi,Math.cos(angle)*radius],[out&&st?-.045:0,mid,0],out?39.5:portrait?61:st?(small?57:51):48,offset);
    if(i===3){
     U.wallTint.value.set(.76,1.1,.56);U.sun.value=.27;
     U.flame.value=hs.choice===2?.09:1.01;U.lamp.value.set(.12,.93,-.01);U.tint.value.set(1.25,1.1,.71)
    }
    if(i===4){U.tint.value.set(1.26,1.13,.88);U.wallTint.value.set(1.42,1.11,1.27)}
    if(st){
     U.wallTint.value.set(...[[.84,1.21,1.15],[2.53,1.29,.55],[1.94,.63,.48],[.67,.86,1.4]][a.wall]);
     U.sun.value=[1,.82,.21][day]*[1,.52,.69,1][a.weather];
     U.tint.value.set(...[[1.20,1.15,.99],[1.38,1.01,.68],[.74,.77,1.33]][day]);
     if(a.weather===1)U.tint.value.multiply(new T.Vector3(.68,.85,1.23));
     if(a.weather===3)U.tint.value.multiply(new T.Vector3(1.08,.92,1.12));
     U.flame.value=day===2?1:.13;U.lamp.value.set(-.526,1.29,.3);
     let c=a.items.find(x=>x.name==='candle');if(c){U.flame.value+=.48;U.lamp.value.set(c.x,.88,c.z)}
    }
   }
  }
  world.updateMatrixWorld(true);cam.updateMatrixWorld(true);
  gpu.setRenderTarget(target);gpu.render(world,cam);
  gpu.setRenderTarget(null);gpu.render(renderQuad,flat);
  return canvas
 }
 return{init,sync,draw,focus,project,intersect,get canvas(){return canvas}}
})();
