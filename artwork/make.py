"""Build from the repository root with Blender -b -t 4 -P artwork/make.py.
Dimensions in metres. Local helper axes use x right, y up, z toward viewer."""
import os,struct,math,random,bpy,bmesh
from math import sin,cos,pi,tau,sqrt
from mathutils import Vector, Matrix
from collections import defaultdict
random.seed(25)
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
wood='9c4622';ink='21263a';jade='257261';lemon='ffbc29';honey='d58221';butter='ffe593';clay='bd5235';rose='af3520';mid='324f81';navy='1a3359';cream='fff0c3';green='496538';gold='f9ad35';sky='7cb7ce';bone='e0c394'
def asset(key):
 global group
 group=key
def make(name,verts,faces,col,rounding=0):
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata([(x,-z,y) for x,y,z in verts],[],faces);mesh.update()
 if col not in mats:
  m=bpy.data.materials.new('Pigment '+col);m.diffuse_color=[(i/255)**2.2 for i in bytes.fromhex(col)]+[1];mats[col]=m
 mesh.materials.append(mats[col])
 ob=bpy.data.objects.new(name,mesh);bpy.context.scene.collection.objects.link(ob)
 ob['assembly']=group;ob['pigment']=col
 if rounding:
  bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.bevel(bm,geom=list(bm.edges),offset=rounding,segments=1,affect='EDGES');bm.to_mesh(mesh);bm.free()
 return ob
def box(name,c,size,col,r=0,ang=0,ax='Y'):
 m=Matrix.Rotation(ang,3,ax)
 v=[Vector(c)+m@Vector((a*size[0]/2,b*size[1]/2,d*size[2]/2)) for d in [-1,1] for b in [-1,1] for a in [-1,1]]
 make(name,v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],col,r)
def lathe(name,c,profile,col,n=16,scale=1):
 v=[];f=[]
 for y,r in profile:
  for j in range(n):
   a=tau*j/n;v.append((c[0]+r*cos(a),c[1]+y,c[2]+r*sin(a)*scale))
  k=len(v)-n
  if k:
   for j in range(n):f.append((k+j,k+(j+1)%n,k+(j+1)%n-n,k+j-n))
 make(name,v,f,col)
def rod(c,d,w,col,k=0,n=10,name="Turned wood"):
 axis=(Vector(d)-Vector(c)).normalized()
 u=axis.cross(Vector((0,0,1)) if abs(axis.z)<.8 else Vector((1,0,0))).normalized()
 v=axis.cross(u);k=k or w
 p=[Vector(x)+r*(u*cos(tau*j/n)+v*sin(tau*j/n)) for x,r in [(c,w),(d,k)] for j in range(n)]
 f=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 make(name,p,f,col)
def disk(c,r,h,col,n=18):rod((c[0],c[1]-h/2,c[2]),(c[0],c[1]+h/2,c[2]),r,col,n=n,name='Disc')
def stroke(points,r,col,n=7):
 for a,b in zip(points,points[1:]):rod(a,b,r,col,n=n,name='Binding')
def arc(c,r,a,b,col,w,n=12,vert=False):
 pts=[(c[0]+r*cos(q),c[1]+r*sin(q)*vert,c[2]+r*sin(q)*(not vert)) for q in [a+(b-a)*i/n for i in range(n+1)]]
 stroke(pts,w,col)
def chair(kind):
 asset(['rush','guest','blue'][kind]);p=[lemon,wood,'306b95'][kind];q=[honey,'672d24','234567'][kind]
 for s in [-1,1]:
  x=s*.245
  for back in [0,1]:
   z=-.211 if back else .21
   rod((x*1.06,.01,z*1.09),(x,.47,z),.022,p,.034)
   for y in [.035,.37,.4,.475]:disk((x*(1+(1-y/.47)*.06),y,z*(1+(1-y/.47)*.09)),.032,.011,q)
   if back:
    rod((x,.431,z),(x*.97,1.14,z-.116),.034,p,.026)
    disk((x*.97,1.14,z-.116),.024,.018,q)
   else:disk((x,.488,z),.032,.025,p)
   rod((x,.145,z*1.06),(0,.145,z*1.06),.016,q)
  for y in [.11,.32,.442]:rod((x,y,-.22),(x,y,.22),.014 if y<.4 else .029,p)
  rod((x,.442,.21),(0,.442,.21),.029,q)
  if kind==1:
   rod((x,.46,.2),(x,.726,.188),.021,wood,.029)
   pts=[(x+.016*s*sin(i*pi/14),.72+.024*sin(i*pi/9),.236-i*.037) for i in range(15)]
   stroke(pts,.031,p);stroke([(a,b+.024,c) for a,b,c in pts],.008,'c77d3c')
 for level in range([3,1,2][kind]):
  h=1.073-level*.149;high=[.083,.14,.106][kind]
  v=[];f=[]
  for j in range(13):
   x=(j-6)*.041;z=-.216-(h-.45)*.165-.036*(1-(x/.246)**2)
   curve=(.035+kind*.008)*(1-(x/.246)**2)
   for k in [-1,1]:
    for t in [-1,1]:v.append((x,h+curve+k*high*(1-abs(x)*.6)*.5,z+t*.014))
   if j:
    for a,b in [(0,2),(2,3),(3,1),(1,0)]:
     n=j*4;f.append((n-4+a,n-4+b,n+b,n+a))
  make('Bowed cross rail',v,f,p)
 if kind==2:
  for i in range(-3,4):rod((i*.052,.46,-.211),(i*.052,.886,-.303),.011,p)
 box('Seat pad',(0,.463,0),(.47,.05,.435),['b99137','8c7629','447777'][kind],.016)
 # diagonal woven straw, alternating sheaves
 for side in range(4):
  a=side*pi*.5
  for i in range(25):
   t=.013+i*.0083
   x1,z1=(-t,t);x2,z2=(t,t)
   def pl(x,z):return ((x*cos(a)+z*sin(a))*1.047,.488+.006*sin(t*12),-x*sin(a)+z*cos(a))
   rod(pl(x1,z1),pl(x2,z2),.0046,random.choice([['d89e3a','ffde72','b37629','ebbd47'],['948733','b4a04f','887327'],['709690','74b4ba','417b85']][kind]),n=5)
for i in range(3):chair(i)
asset('bed')
for s in [-1,1]:
 for j in [-1,1]:
  rod((s*.61,0,j*1.04),(s*.61,1.15-j*.13,j*1.04),.062,honey,.058)
  disk((s*.61,1.15-j*.13,j*1.04),.06,.036,lemon)
 box('Bed rail',(s*.607,.335,0),(.069,.257,2.07),honey,.017)
 height=.94-.13*s
 for j in range(-4,5):box('Panel',(j*.126,(.24+height)/2,s*1.04),(.124,height-.24,.068),['e09028','de8121','d67428'][j%3],.009)
 for j in range(-6,6):
  def crown(i):return (i*.1,height+.078*(1-(i/6)**2),s*1.04)
  rod(crown(j),crown(j+1),.063,lemon)
box('Mattress',(0,.463,0),(1.16,.18,2.04),'f4cb79',.065)
for i in [-1,1]:
 box('Pillow',(0,.665+i*.062,-.725-i*.121),(1.01,.177,.52),['fff4c5','ffe187'][i==1],.08,.28,'X')
for rumple in range(2):
 asset('wrinkle' if rumple else 'duvet')
 box('Blanket',(0,.568,.242),(1.247,.093,1.51),rose,.028)
 for j in range(22):
  y=.613+(.08*sin(j*.55)**2 if rumple else .004*cos(j*1.4))
  box('Quilt fold',(.02*sin(j*1.4),y,-.44+j*.065),(1.24,.039,.098),['b52d17','cb3214','bc341a','d33b1d'][j%4],.015,.075*cos(j) if rumple else 0,'Z')
 box('Linen',(0,.627,-.39),(1.247,.07,.3),cream,.022,.14 if rumple else 0,'Z')
asset('table')
box('Top',(0,.79,0),(1.17,.084,.7),'b76122',.019)
box('Drawer',(0,.67,0),(1.04,.172,.602),wood,.012)
box('Apron',(0,.681,.309),(.95,.134,.024),'bd6a2c',.006)
for j in [-1,1]:
 rod((j*.29,.68,.311),(j*.29,.68,.369),.022,ink,.037)
 for k in [-1,1]:
  rod((j*.461,0,k*.24),(j*.461,.64,k*.24),.029,wood,.042)
  for y in [.117,.50,.55]:disk((j*.461,y,k*.24),.043,.023,honey)
asset('vase')
lathe('Ochre jug',(0,0,0),[(0,0),(0,.115),(.045,.143),(.16,.181),(.207,.183),(.208,0)],'f6da86',28)
lathe('Honey glaze',(0,0,0),[(.207,.183),(.263,.177),(.322,.138),(.351,.094),(.387,.089),(.396,.102),(.415,.101),(.418,.08)],'df8522',28)
disk((0,.41,0),.082,.009,'352e18');disk((0,.208,0),.185,.008,'a55920')
asset('pitcher')
lathe('Ewer',(0,0,0),[(.005,.058),(.02,.078),(.135,.09),(.16,.077),(.2,.042),(.24,.045),(.255,.065),(.264,.05)],'79c9de')
arc((.07,.158,0),.057,-1.65,1.94,'4d86a7',.009,14,True)
disk((0,.26,0),.045,.009,navy)
asset('easel')
for s in [-1,1]:rod((s*.412,0,.2),(s*.016,1.785,-.042),.027,honey,n=6)
rod((0,0,-.514),(0,1.62,0),.023,wood)
box('Shelf',(0,.72,.16),(.951,.045,.156),honey,.006)
box('Board',(0,1.1,.124),(.91,.759,.067),bone,.008)
asset('shutter')
box('Shutter',(0,0,0),(.702,1.476,.048),jade,.012)
for j in range(-6,7):
 box('Louvre',(0,j*.092,0),(.59,.08,.048),['187064','509657','2d834c'][j%3],.008,-.42,'X')
for s in [-1,1]:
 box('Frame',(s*.322,0,0),(.066,1.487,.099),'28664e',.009)
 box('Crossbar',(0,s*.658,0),(.705,.119,.075),'4b9349',.01)
asset('book')
for y in [.006,.05]:box('Cover',(0,y,0),(.19,.01,.24),'17456c',.004)
box('Pages',(0,.028,0),(.18,.038,.23),bone,.002)
rod((-.09,.031,-.122),(-.09,.031,.122),.026,navy)
for j in [-1,1]:box('Gold rule',(0,.056,j*.085),(.13,.002,.003),gold)
for j in range(3):box('Stamp',(0,.056,.018-j*.015),(.077-j*.013,.003,.004),butter)
asset('candle')
disk((0,.014,0),.071,.027,'917540');disk((0,.03,0),.059,.012,lemon)
disk((0,.067,0),.033,.087,'9e5730')
disk((0,.18,0),.024,.194,cream)
rod((0,.277,0),(0,.291,0),.004,ink)
lathe('Flame',(0,.283,0),[(0,.004),(.019,.013),(.064,0)],'fff5a6')
asset('pipe')
stroke([(-.087,.012,.04),(-.025,.015,.013),(.065,.027,-.023)],.009,'552f1d')
lathe('Bowl',(.068,0,-.023),[(.003,.017),(.022,.029),(.074,.036),(.077,.024)],'91502b')
disk((.068,.073,-.023),.025,.004,'301820')
asset('cup')
disk((0,.009,0),.088,.018,cream);disk((0,.014,0),.083,.012,mid)
lathe('Cup',(0,.02,0),[(0,.035),(.028,.05),(.096,.056),(.102,.052)],'fff0c6',26)
disk((0,.114,0),.053,.004,'532318')
arc((.059,.077,0),.029,-1.92,2,cream,.008,16,True)
asset('specs')
for s in [-1,1]:
 arc((s*.046,.012,.042),.038,0,tau,ink,.003,24)
 stroke([(s*.083,.013,.043),(s*.069,.023,-.061),(-s*.032,.013,-.069)],.003,'873921')
rod((-.011,.012,.042),(.011,.012,.042),.003,wood)
asset('camera')
box('Leatherette',(0,.077,0),(.242,.151,.086),ink,.014)
for i in [.009,.142]:box('Chrome',(0,i,0),(.246,.018,.098),'b9c7ba',.005)
for s in [-1,1]:
 disk((s*.084,.158,0),.028,.02,navy,24);disk((s*.084,.173,0),.023,.01,bone,24)
box('Prism',(0,.152,0),(.098,.057,.094),'e7c797',.011)
for i,(r,c) in enumerate([(.069,bone),(.066,ink),(.063,navy),(.063,ink),(.066,'505a61'),(.065,ink),(.059,ink),(.052,'869385'),(.049,ink),(.041,'20475e')]):
 rod((0,.079,.042+i*.009),(0,.079,.051+i*.009),r,c,n=28)
rod((-.014,.093,.132),(-.014,.093,.134),.01,'85bbca')
asset('paper')
box('Folded newsprint',(0,.012,0),(.218,.023,.297),bone,.004)
for i in range(3):
 for j in range(15):
  box('Print',(-.064+i*.064,.024,j*.012-.071),(.054,.001,.004),'867765')
for i in range(2):box('Headline',(0,.024,-.124+i*.024),(.186-i*.04,.001,.014),ink)
asset('watch')
box('Strap',(0,.012,0),(.045,.021,.27),'672d1c',.006)
for z in range(5):disk((0,.023,.071+.013*z),.003,.002,ink)
disk((0,.032,0),.056,.031,gold,32);disk((0,.049,0),.05,.006,cream,32)
for j in range(12):disk((.043*sin(j*pi/6),.053,.043*cos(j*pi/6)),.003,.002,navy)
for i in [-1,1]:rod((0,.056,0),(i*.029,.056,-.018),.0025,ink)
asset('toy')
box('Running board',(0,.051,0),(.226,.029,.114),rose,.006)
box('Cab',(.064,.115,0),(.083,.112,.101),lemon,.008)
box('Roof',(.064,.171,0),(.108,.023,.127),jade,.005)
rod((-.107,.10,0),(.035,.10,0),.047,mid)
rod((-.08,.12,0),(-.08,.19,0),.014,ink,.025)
for s in [-1,1]:
 box('Cab glass',(.063,.13,s*.049),(.05,.042,.007),navy)
 for x in [-.07,.004,.074]:
  rod((x,.034,s*.047),(x,.034,s*.065),.033,rose);rod((x,.034,s*.066),(x,.034,s*.07),.011,butter)
asset('scarf')
for i in range(24):
 box('Knit',(-.122+i*.01,.021+.013*cos(i*.55),.015*sin(i*.5)),(.021,.038,.195),[rose,'af2428','b62628','cb383d',butter,wood][i%6],.006)
for i in range(11):
 rod((.124,.021,.017*i-.08),(.155,.007,.018*i-.078),.004,rose)
# A compact archive of indexed triangle batches, with a dedicated Blender collection per asset.
archive=defaultdict(lambda:defaultdict(lambda:([],[])))
groups={}
for ob in list(bpy.context.scene.objects):
 key=ob['assembly'];col=ob['pigment']
 if key not in groups:
  cl=bpy.data.collections.new(key);bpy.context.scene.collection.children.link(cl);groups[key]=cl
 bpy.context.scene.collection.objects.unlink(ob);groups[key].objects.link(ob)
 mesh=ob.data;mesh.calc_loop_triangles()
 vs,ts=archive[key][col];off=len(vs)
 vs.extend((v.co.x,v.co.z,-v.co.y) for v in mesh.vertices)
 ts.extend(i+off for tri in mesh.loop_triangles for i in tri.vertices)
for i,key in enumerate(groups):
 loc=((i%5)*2.5, -(i//5)*2.9, 0)
 anchor=bpy.data.objects.new(key.title(),None);groups[key].objects.link(anchor)
 for ob in groups[key].objects:
  if ob!=anchor:ob.parent=anchor
 anchor.location=loc
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,"artwork","Yellow-House.blend"),compress=True)
with open(os.path.join(root,'assets','studio.bin'),'wb') as f:
 f.write(b'ARL1')
 for key,m in archive.items():
  f.write(bytes([len(key)])+key.encode()+bytes([len(m)]))
  for col,(vs,ts) in m.items():
   f.write(bytes.fromhex(col)+struct.pack('<HH',len(vs),len(ts)))
   for v in vs:f.write(struct.pack('<hhh',*[round(c*12000) for c in v]))
   f.write(struct.pack('<%dH'%len(ts),*ts))
print('Assemblies:',list(groups))
