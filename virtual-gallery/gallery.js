const T=THREE,pi=Math.PI,{sin,cos,abs,min,max}=Math,clamp=T.MathUtils.clamp
const el=document.createElement("canvas"),gl=el.getContext("webgl2",{antialias:true,alpha:true}),renderer=gl?new T.WebGLRenderer({canvas:el,context:gl,antialias:true,alpha:true}):software(el)
document.body.prepend(el)
$("marker").append($("person").cloneNode(true));$('marker').firstChild.removeAttribute('id');const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.035,200),ray=new T.Raycaster(),V=T.Vector3
let seed=6228
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function canvas(w,h,color){
 let c=document.createElement('canvas');c.width=w;c.height=h
 let g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,w,h);return g
}
function texture(g){let t=new T.CanvasTexture(g.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const basic=c=>new T.MeshBasicMaterial(c.isTexture?{map:c}:{color:c}),boxGeo=new T.BoxGeometry(),planeGeo=new T.PlaneGeometry()
function mesh(geo,m,x,y,z,parent=scene){let o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o}
function box(x,y,z,w,h,d,c,p){let o=mesh(boxGeo,Array.isArray(c)?c:basic(c),x,y,z,p);o.scale.set(w,h,d);return o}
function plane(x,y,z,w,h,c,p){let o=mesh(planeGeo,basic(c),x,y,z,p);o.scale.set(w,h,1);return o}
function group(x,z,a=0){let g=new T.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=a;return g}
let barriers=[],walls=[],hits=[]
function obstacle(x,z,w,d){barriers.push([x,z,w/2,d/2])}
function soft(g,x,y,w,h,blur,alpha){g.save();g.filter='blur('+blur+'px)';g.fillStyle='rgba(36,29,22,'+alpha+')';g.fillRect(x,y,w,h);g.restore()}
// Origin at plan centre, north is -Z. A world unit equals one metre.
const width=22,depth=15,H=3.13,unit=64,inside=group(0,0),segments=[]
const base=canvas(1400,1100,'transparent')
soft(base,165,202,1056,727,53,.24);soft(base,175,189,1048,724,12,.27)
let shade=plane(0,-.33,0,29.2,22.8,texture(base));shade.rotation.x=-pi/2;shade.material.transparent=true
const faces=(side,top,front)=>[side,side,top,side,front,front].map(basic)
box(0,-.16,0,width,.30,depth,faces(0xaaa9a6,0xe6e5e1,0xcac9c6))
const fg=canvas(width*unit,depth*unit,'#e5e3dd')
function glow(g,x,y,r,c){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)}
function patch(x,z,w,d,c){fg.fillStyle=c;fg.fillRect((x+11)*unit,(z+7.5)*unit,w*unit,d*unit)}
patch(-5,-7.5,5,4,'#eedfd8');patch(0,-7.5,5.5,4,'#dfe4d8');patch(5.5,-7.5,5.5,4,'#dbe2e9')
patch(-5,-3.5,8,7.5,'#f4f3f0');patch(3,1.5,8,6,'#e0e6e7')
patch(3,-3.5,8,5,'#d9d8c9')
for(let i=0;i<18000;i++){fg.fillStyle=i%2?'#fff6':'#655b4e21';fg.fillRect((14+rand()*8)*unit,(4+rand()*5)*unit,rand()*3,1)}
for(let i=0;i<11;i++)for(let j=0;j<8;j++){
 fg.strokeStyle='#a6a6a11c';fg.lineWidth=1;fg.strokeRect(i*128,j*128,128,128)
 glow(fg,i*128+64,j*128+42,119,'#fffefb24')
}
patch(-5,4,8,3.5,'#302f30')
glow(fg,640,496,142,'#ffffffee')
function contact(x,z,w,d,a=0){
 fg.save();fg.translate((x+11)*unit,(z+7.5)*unit);fg.rotate(-a)
 let X=-w*32,Z=-d*32
 soft(fg,X-15,Z+1,w*unit+14,d*unit+16,16,.21)
 soft(fg,X-5,Z-5,w*unit+10,d*unit+10,7,.28)
 soft(fg,X-1,Z-1,w*unit+2,d*unit+2,2,.19);fg.restore()
}
const finishes=new Map()
function surface(l,c='#f5f4f1'){
 let count=Math.ceil(l/2.9),key=count+c
 if(finishes.has(key))return finishes.get(key)
 let g=canvas(512,256,c)
 if(c!=='#29282a')for(let i=0;i<count;i++)glow(g,(i+.5)*512/count,101,165,'#ffffff81')
 let a=g.createLinearGradient(0,0,0,256)
 for(let [t,v] of [[0,'#554e4416'],[.48,'#554e4400'],[.94,'#554e441b'],[1,'#554e4440']])a.addColorStop(t,v)
 g.fillStyle=a;g.fillRect(0,0,512,256);let m=basic(texture(g));finishes.set(key,m);return m
}
const dark='#29282a',white='#f6f5f2',rose='#f3e3dd',sage='#e5ebdf',sky='#e2ebf3',L=pi/2,R=-pi/2
function wall(x,z,w,d,h=H,edge=0,front=white,back=white,a=0){
 const p=group(x,z,a),side=surface(d,'#e4e2df')
 walls.push({p,edge});barriers.push([x,z,w/2,d/2,a])
 const c=w>d?[side,side,basic(0xffffff),side,surface(w,front),surface(w,back)]:[surface(d,front),surface(d,back),basic(0xffffff),side,side,side]
 const b=box(0,h/2,0,w,h,d,c,p)
 hits.push(b)
 if(!edge||edge<3)contact(x,z,w,d,a)
 return p
}
function hor(x1,x2,z,edge=0,c=white,b=white){return wall((x1+x2)/2,z,x2-x1,.16,H,edge,c,b)}
function ver(z1,z2,x,edge=0,c=white,b=white){return wall(x,(z1+z2)/2,.16,z2-z1,H,edge,c,b)}
const hallBack=hor(-11,-5,-7.42,1),b1=hor(-5,0,-7.42,1,rose),b2=hor(0,5.5,-7.42,1,sage),b3=hor(5.5,11,-7.42,1,sky)
const west=ver(-7.34,7.34,-10.92,2),east=ver(-7.34,7.34,10.92,3,white,sky)
hor(-11,-9.2,7.42,4);hor(-6.8,-5,7.42,4)
const rear=hor(-5,3,7.42,4,white,dark);hor(3,11,7.42,4)
const doorSides=[]
for(let [x,c,b] of [[-5,rose,white],[0,sage,rose],[5.5,sky,sage]]){
 doorSides.push([ver(-7.34,-6.25,x,0,c,b),ver(-4.75,-3.5,x,0,c,b)])
 box(x,2.865,-5.5,.16,.53,1.5,0xf3f1ed,inside)
}
const f1=hor(-5,0,-3.5,0,white,rose),f2=hor(0,5.5,-3.5,0,white,sage)
const f3=hor(5.5,7.5,-3.5,0,white,sky),f4=hor(9.5,10.84,-3.5,0,white,sky)
const black=hor(-5,3,4,0,dark)
const divider=ver(-3.5,-.425,-5)
ver(.925,4,-5);ver(4,5,-5,0,dark);ver(6.4,7.34,-5,0,dark)
ver(-3.5,-.425,3);ver(.925,4,3);ver(4,5,3,0,white,dark);ver(6.4,7.34,3,0,white,dark)
hor(3,6.2,1.5);hor(7.8,10.84,1.5)
const hinge=wall(-8,3.86,3.18,.165,2.63,0,white,white,1.01)
// Grand Hall walls continue above the model cut plane to the 9 m roof.
function up(x,z,w,d){box(x,(9+H)/2,z,w,9-H,d,faces(0xe4e2dd,0xffffff,0xf4f3f0),inside)}
up(-10.92,0,.16,15);up(-8,-7.42,6,.16);up(-8,7.42,6,.16);up(-5,0,.16,15)
for(let z of [-5.5,.25,5.7])box(-5,2.87,z,.16,.52,1.5,0xeceae7,inside)
box(-8,1.57,7.49,2.4,3.14,.035,0xfafafa,inside)
function arc(cx,cz,rx,rz,start,end){
 let N=Math.ceil((end-start)*rx*4.2)
 const p=[],uv=[],ids=[],ns=[]
 for(let i=0;i<=N;i++){
  let t=start+(end-start)*i/N,x=cx+rx*cos(t),z=cz+rz*sin(t)
  if(i){
   let [u,v]=ns[i-1],a=Math.atan2(v-z,x-u)
   barriers.push([(u+x)/2,(v+z)/2,Math.hypot(u-x,v-z)/2,.072,a])
  }
  ns.push([x,z])
  for(let [r,y] of [[-.074,0],[-.074,2.8],[.074,2.8],[.074,0]]){
   p.push(x+r*cos(t),y,z+r*sin(t));uv.push(i/N,y/2.8)
  }
  if(i)for(let j=0;j<3;j++){let u=(i-1)*4+j;ids.push(u,u+4,u+1,u+1,u+4,u+5)}
 }
 ids.push(0,1,2,0,2,3);let e=N*4;ids.push(e,e+2,e+1,e,e+3,e+2)
 const geo=new T.BufferGeometry();geo.setIndex(ids);geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 const m=surface(6).clone();m.side=T.DoubleSide;hits.push(mesh(geo,m,0,0,0))
 fg.save();fg.beginPath();fg.ellipse((cx+11)*64,(cz+7.5)*64,rx*64,rz*64,0,start,end);fg.lineWidth=14;fg.strokeStyle='#49403c63';fg.filter='blur(9px)';fg.stroke();fg.restore()
}
arc(-1,.25,2.69,2.69,.26,pi-.26);arc(-1,.25,2.69,2.69,pi+.26,2*pi-.26)
arc(7,4.5,3.18,2.23,pi+.32,1.5*pi-.245);arc(7,4.5,3.18,2.23,-pi/2+.245,pi-.32)
const frameShadow=canvas(192,192,'transparent');soft(frameShadow,17,18,158,159,6,.48)
const shadeMap=texture(frameShadow),exhibits=[]
// Catalogue sizes are centimetres, oriented by the source photograph.
// For works without a size use a comparable long edge and keep the photo ratio.
const displays={},byArtist=Array.from({length:8},()=>[])
// Plan coordinates remain fixed for the map and navigation.
const expansion=3,lifeSize=[],curvedFrames=[]
function hang(n,key,p,offset,a,y=1.55){
 const data=catalogue[key],id=byArtist[n].length
 const [w,h]=(data.size||data.estimate).map(cm=>cm/100)
 const side=abs(sin(a))>.5,v=p.children[0].scale,f=new T.Group()
 p.add(f)
 f.position.set(side?sin(a)*v.x/2:offset,y,side?offset:cos(a)*v.z/2)
 f.rotation.y=a;lifeSize.push(f)
 if(n===4||n===5)curvedFrames.push([f,f.position.z])
 let s=plane(-.009,-.012,.002,w*1.215,h*1.215,shadeMap,f);s.material.transparent=true
 box(0,0,.017,w+.009,h+.009,.031,0x675f54,f)
 const pic=plane(0,0,.035,w,h,0xf9f8f5,f)
 pic.userData={n,k:id,key,w,h};hits.push(pic);exhibits.push(pic)
 byArtist[n].push(key);displays[key]=pic
 const img=new Image()
 img.onload=()=>{
  const c=artSurface(img,key),scale=min(w/c.canvas.width,h/c.canvas.height)
  const iw=c.canvas.width*scale,ih=c.canvas.height*scale
  pic.scale.set(iw,ih,1);s.scale.set(iw*1.215,ih*1.215,1)
  f.children[1].scale.set(iw+.009,ih+.009,.031)
  label.position.set(n===4||n===5?iw/2-.11:iw/2+.15,n===4||n===5?-ih/2-.1:-min(.31,ih*.34),.008)
  pic.material.color.setHex(0xffffff);pic.material.map=texture(c);pic.material.needsUpdate=true;dirty=true
 }
 img.src=(key==='geum18'?'art/':'thumb/')+key+'.webp'
 const c=canvas(384,184,'#fefefd')
 c.fillStyle='#2f2d29';c.font='bold 32px Arial';c.fillText(artists[n],20,46,345)
 c.font='27px Arial';c.fillText(data.title,20,91,345)
 c.fillStyle='#615e58';c.font='24px Arial';c.fillText(sizeText(data),20,148,345)
 const label=plane(n===4||n===5?w/2-.11:w/2+.15,n===4||n===5?-h/2-.1:-min(.31,h*.34),.008,.185,.089,texture(c),f)
 label.userData=pic.userData;hits.push(label)
}
function row(n,keys,p,a,centre,gap,y=1.55){
 const ids=keys.split(' '),widths=ids.map(key=>(catalogue[key].size||catalogue[key].estimate)[0]/100)
 const length=widths.reduce((a,b)=>a+b)+gap*(ids.length-1)
 const dir=a===L||a===pi?-1:1
 let cursor=centre-dir*length/2
 ids.forEach((key,i)=>{hang(n,key,p,cursor+dir*widths[i]/2,a,y);cursor+=dir*(widths[i]+gap)})
}
hang(1,'geum18',black,0,0,1.59)
row(1,'geum5 geum7 geum13 geum14',b1,0,0,.51)
row(1,'geum21 geum22',b2,0,0,1.15)
for(let [p,a,keys] of [[doorSides[0][1],L,['geum1 geum6 geum8','geum9 geum10 geum11']],[doorSides[1][1],R,['geum12 geum17 geum2','geum3 geum4 geum15']]]){
 row(1,keys[0],p,a,0,.315,1.82);row(1,keys[1],p,a,0,.315,1.3)
}
for(let [i,p,a] of [[16,doorSides[0][0],L],[19,doorSides[1][0],R],[20,doorSides[1][0],R]])hang(1,'geum'+i,p,0,a,i===16?1.55:i===19?1.81:1.28)
row(3,'stephen1 stephen3 stephen5 stephen10 stephen12',b3,0,0,.53)
row(3,'stephen2 stephen6 stephen7',east,R,-5.43,.60)
row(3,'stephen11 stephen13',doorSides[2][1],L,0,.35)
hang(3,'stephen4',doorSides[2][0],0,L)
row(3,'stephen8 stephen9',f4,pi,0,.32)
row(3,'stephen14 stephen15',f3,pi,0,.48)
function curvePicture(n,id,a){
 let [x,z,rx,rz]=n===5?[-1,.25,2.69,2.69]:[7,4.5,3.18,2.23]
 const turn=Math.atan2(-cos(a)/rx,-sin(a)/rz)
 let p=group(x+rx*cos(a),z+rz*sin(a),turn)
 const key=(n===5?'cho':'min')+id,span=(catalogue[key].size||catalogue[key].estimate)[0]/100
 const dummy=new T.Group();dummy.scale.z=.16+span*span/(4*(n===5?rx:1.55));p.add(dummy)
 hang(n,key,p,0,0)
}
;[1,2,3,4,5,6,7,8].forEach((id,i)=>curvePicture(5,id,(i<4?pi:0)+.59+i%4*.652))
;[1,6,7,3,5,10,9,2,8,11,12,4].forEach((id,i)=>curvePicture(4,id,[1.57,1.045,.675,.29,-.59,-1.085,2.15,2.57,3.645,4.01,-.127,4.36][i]))
function label(p,title,sub,a,w,h){
 let g=canvas(768,320,'transparent');g.fillStyle='#272724';g.font='bold 111px Arial';g.fillText(title,25,151,712)
 g.font='48px Arial';g.fillText(sub,30,236,710)
 let sign=plane(sin(a)*.092,1.64,cos(a)*.092,w,h,texture(g),p)
 lifeSize.push(sign);sign.rotation.y=a;sign.material.transparent=true
}
label(hinge,'ART SPACE BYRON','GALLERY    /    INVERELL',0,2.54,1.1)
label(divider,'01 — 03','EXHIBITION ROOMS  →',R,1.62,.72)
label(doorSides[0][0],'01',artists[1],R,.88,.43)
const ped=group(-8,-4.5)
box(0,.265,0,2.58,.53,2.58,faces(0xd5d4cf,0xffffff,0xf7f6f3),ped)
lifeSize.push(ped);obstacle(-8,-4.5,.86,.86);contact(-8,-4.5,.86,.86)
const sh=canvas(160,160,'transparent');glow(sh,80,80,78,'#291c13ac');const smap=texture(sh)
function foot(x,y,z,w,d,p=scene){
 let s=plane(x,y,z,w,d,smap,p);s.rotation.x=-pi/2;s.material.transparent=true
}
const plinths=new Map()
function plinth(id,x,z,w,d,h,a=0){
 const key='debbie'+id,k=byArtist[6].length,info={n:6,k,key}
 byArtist[6].push(key)
 const p=group(x,z,a)
 const b=box(0,h/2,0,w,h,d,faces(0xd2d0ca,0xfffefa,0xf5f4ef),p)
 b.userData=info;hits.push(b);lifeSize.push(p);barriers.push([x,z,w/6,d/6,a]);contact(x,z,w/3,d/3,a)
 box(0,.03,0,w-.05,.06,d-.05,0x867d72,p)
 foot(0,h+.002,0,w*.96,d*.82,p)
 let c=canvas(512,180,'#fdfdfb');c.font='bold 38px Arial';c.fillStyle='#1c1c1b';c.fillText('Debbie Doye',22,62)
 c.font='31px Arial';c.fillText(catalogue[key].title,22,119,469)
 let sign=plane(0,h-.154,d/2+.003,.263,.092,texture(c),p)
 sign.userData=info;hits.push(sign)
 plinths.set(id,{p,h,info})
}
plinth(22,4.61,.18,1.12,.78,1.03,.14);plinth(24,8.51,-1.61,1,.84,.93,-.3)
plinth(25,6.10,-2.47,.99,.71,1.07);plinth(26,9.95,-.17,.9,.66,.96,-.83)
plinth(27,5.94,.85,.72,.51,1.1)
plinth(21,-9.83,-1.74,.82,.77,.97,.68)
plinth(23,-6.21,-1.72,.76,.74,1.02,-.68)
plinth(18,-9.97,1.57,.78,.72,.99,.96)
plinth(19,-6.07,1.6,.69,.63,1.07,-.91)
plinth(20,-9.96,5.98,.91,.67,1.01,.96)
plinth(28,-5.87,3.48,.61,.61,1.061,-.88)
for(let [x,z,r] of [[4.04,-2.33,.51],[9.98,-2.67,.35],[9.99,.74,.53]]){
 contact(x,z,r,r);obstacle(x,z,r*1.78,r*1.78)
 for(let j=0;j<10;j++){
  const a=j*2.4,t=j?.66*r:0
  let b=mesh(new T.DodecahedronGeometry(r*(j?.44:.77),1),new T.MeshLambertMaterial({color:[0x818957,0x73784b,0x8e935f,0x777959][j%4]}),x+t*sin(a),.025,z+t*cos(a))
  b.scale.y=.55;b.rotation.y=a
 }
}
function lights(s){
 s.add(new T.HemisphereLight(0xfff9ec,0xeadcc9,1.42))
 let sun=new T.DirectionalLight(0xfff6e3,2.17);sun.position.set(-4,7,4);s.add(sun)
 let rim=new T.DirectionalLight(0xe2f2ff,1.27);rim.position.set(3,3,-5);s.add(rim)
}
lights(scene)
const models=new Map()
async function loadCeramics(){
 const ab=await (await fetch('ceramics.bin')).arrayBuffer()
 let pos=0
 while(pos<ab.byteLength){
  const [id,n,m]=new Uint32Array(ab,pos,3);pos+=12
  const data=new Float32Array(ab,pos,n*9);pos+=n*36
  const indices=new Uint32Array(ab,pos,m);pos+=m*4
  const geometry=new T.BufferGeometry(),verts=[],norms=[],colors=[],rgb=new T.Color()
  for(let i=0;i<data.length;i+=9){
   verts.push(data[i],data[i+1],data[i+2]);norms.push(data[i+3],data[i+4],data[i+5])
   rgb.setRGB(data[i+6],data[i+7],data[i+8],T.SRGBColorSpace)
   colors.push(rgb.r,rgb.g,rgb.b)
  }
  for(const [name,v] of Object.entries({position:verts,normal:norms,color:colors}))geometry.setAttribute(name,new T.Float32BufferAttribute(v,3))
  geometry.setIndex(new T.BufferAttribute(indices,1));geometry.computeBoundingBox()
  const {p,h,info}=plinths.get(id),o=mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.54,side:T.DoubleSide}),0,h+.003,0,p)
  o.userData=info;hits.push(o);models.set(info.key,o)
 }
 dirty=true
 if($('art').open&&currentArt?.n===6)$('flip').hidden=false
}
const floor=plane(0,0,0,width,depth,texture(fg));floor.rotation.x=-pi/2;hits.push(floor)
const env=canvas(1024,512,'#eeeeeb')
for(let i=0;i<40;i++){env.fillStyle=['#151515','#85817b','#252423','#ffffff'][i%4];env.fillRect(rand()*1024,110+rand()*85,rand()*105,90+rand()*126)}
env.fillStyle='#a5a29e';env.fillRect(0,320,1024,192)
let map=texture(env);map.mapping=T.EquirectangularReflectionMapping
let knot=mesh(new T.TorusKnotGeometry(.69,.205,gl?240:108,gl?32:14,2,3),new T.MeshStandardMaterial({metalness:1,roughness:.16,envMap:map,envMapIntensity:1.32}),0,1.95,0,ped)
knot.rotation.set(.28,.1,.34);knot.scale.set(1.21,1.38,1.11);knot.position.y+=.53-new T.Box3().setFromObject(knot,true).min.y
hits.push(knot);hits.push(ped.children[0])
foot(0,.533,0,2.46,2.45,ped)
function roof(x,z,w,d,h,clr=0xefece6){
 box(x,h+.06,z,w,.12,d,clr,inside)
}
roof(-8,0,6,15,9);roof(3,-5.5,16,4,H);roof(-1,5.75,8,3.5,H,0x1f1e20);roof(7,4.5,8,6,H)
roof(-1,.25,8,7.5,H)
let skywindow=mesh(new T.CylinderGeometry(1.97,1.97,.049,72),basic(0xffffff),-1,H-.033,.25,inside)
mesh(new T.CylinderGeometry(2,2,.032,72),basic(0xc3c2bc),-1,H-.018,.25,inside)
let air=mesh(new T.SphereGeometry(62,20,20),basic(0xe9f2f9),0,0,0,inside);air.material.side=T.BackSide
let walking=false,az=.16,alt=.935,zoom=1,yaw=innerWidth<innerHeight*.8?-.11:0,pitch=0,player=new V(-8.17,1.61,6.87),target=null,dirty=true,keys={},jx=0,jy=0,transition=null
function resize(){cam.aspect=innerWidth/innerHeight;renderer.setPixelRatio(min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);dirty=true}
onresize=resize;resize()
function view(){
 const factor=walking?expansion:1
 scene.scale.set(factor,1,factor)
 for(const obj of lifeSize)obj.scale.set(1/factor,1,1/factor)
 for(const [frame,offset] of curvedFrames)frame.position.z=.08+(offset-.08)/(factor*factor)

 let w=innerWidth,h=innerHeight
 if(!walking){
 let wide=22*abs(cos(az))+15*abs(sin(az)),tall=(22*abs(sin(az))+15*abs(cos(az)))*sin(alt)+3.4*cos(alt)
 let span=max(wide/cam.aspect/(w<600?.94:.87),tall/(w<600?.55:.775))/zoom
 cam.fov=2*Math.atan(span/180)*180/pi
 let center=new V(0,1.12,0)
 cam.position.set(sin(az)*cos(alt),sin(alt),cos(az)*cos(alt)).multiplyScalar(90).add(center);cam.lookAt(center)
 }else{
 cam.position.copy(player);cam.position.x*=factor;cam.position.z*=factor;cam.rotation.set(pitch,yaw,0,'YXZ');cam.fov=cam.aspect<1?clamp(2*Math.atan(.48/cam.aspect)*180/pi,78,99):68
 }
 if(transition){
  let t=min(1,(performance.now()-transition.time)/420)
  el.style.opacity=1-.64*Math.sin(t*pi)
  if(t===1){transition=null;el.style.opacity=1}
 }
 if(walking&&zone(player.x,player.z)===7&&cam.aspect<1)cam.fov=max(cam.fov,2*Math.atan(.55/cam.aspect)*180/pi)
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 inside.visible=walking
 for(let {p,edge} of walls)p.visible=walking||!edge||[true,cam.position.z>=-7.42,cam.position.x>=-10.92,cam.position.x<=10.92,cam.position.z<=7.42][edge]
 if(walking)updatePlan()
 if(!walking){let v=player.clone();v.y=.02;v.project(cam);Object.assign($('marker').style,{left:w*(1+v.x)/2+'px',top:h*(1-v.y)/2+'px',visibility:transition||abs(v.x)>.96||abs(v.y)>.95?'hidden':'visible'})}
 renderer.render(scene,cam)
}
function localPoint(x,z,a){return [x*cos(a)-z*sin(a),x*sin(a)+z*cos(a)]}
const nearby=Array.from({length:22*15},(_,i)=>{
 const x=i%22-10.5,z=Math.floor(i/22)-7
 return barriers.filter(([a,b,w,d,t=0])=>abs(a-x)<1.22+w*abs(cos(t))+d*abs(sin(t))&&abs(b-z)<1.22+w*abs(sin(t))+d*abs(cos(t)))
})
function around(x,z){return nearby[Math.floor(x+11)+Math.floor(z+7.5)*22]||barriers}
function free(x,z){
 return abs(x)<10.76&&abs(z)<7.26&&!around(x,z).some(([u,v,w,d,a=0])=>{
  let [X,Z]=localPoint(x-u,z-v,a)
  return abs(X)<w+.075&&abs(Z)<d+.075
 })
}
// Resolve short steps along the local tangent, including curved wall segments.
function glide(dx,dz){
 const steps=Math.ceil(Math.hypot(dx,dz)/.035)
 dx/=steps;dz/=steps
 for(let i=0;i<steps;i++){
  const x=player.x+dx,z=player.z+dz
  if(free(x,z)){player.x=x;player.z=z;continue}
  let best=0,bx=0,bz=0
  function tryStep(u,v){
   const score=u*dx+v*dz
   if(score>best&&free(player.x+u,player.z+v)){best=score;bx=u;bz=v}
  }
  tryStep(dx,0);tryStep(0,dz)
  for(const [u,v,w,d,a=0] of around(x,z)){
   const [X,Z]=localPoint(x-u,z-v,a)
   if(Math.abs(X)>=w+.075||Math.abs(Z)>=d+.075)continue
   const [du,dv]=localPoint(dx,dz,a)
   tryStep(...localPoint(du,0,-a));tryStep(...localPoint(0,dv,-a))
  }
  player.x+=bx;player.z+=bz
 }
}
function mode(b,pt){
 if(b===walking)return
 transition={time:performance.now()}
 if(pt&&free(pt.x,pt.z)){player.set(pt.x,1.61,pt.z);yaw=lookAtZone(pt.x,pt.z);pitch=0}
 stopInput();walking=b;dirty=true;target=null
 document.body.classList.toggle('walk',b);$('walk').classList.toggle('active',b);$('over').classList.toggle('active',!b)
 hint()
}
$('walk').onclick=$('marker').onclick=()=>mode(true);$('over').onclick=()=>mode(false)
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let orbitEnabled=!reducedMotion.matches,orbitAfter=0,lastOrbit=0,inViewport=true
function setOrbit(enabled){
 orbitEnabled=enabled
 orbitAfter=lastOrbit=0
 const b=$('orbitToggle')
 b.title=enabled?'Pause rotation':'Start rotation'
 b.setAttribute('aria-label',b.title)
 b.querySelector('path').setAttribute('d',enabled?'M9 5v14M15 5v14':'M7 4l12 8-12 8Z')
}
setOrbit(orbitEnabled)
$('orbitToggle').onclick=()=>setOrbit(!orbitEnabled)
reducedMotion.addEventListener?.('change',e=>setOrbit(!e.matches))
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{inViewport=entry.isIntersecting}).observe(el)
function holdOrbit(){if(!walking)orbitAfter=performance.now()+4000}
function rotateOverview(t){
 if(!orbitEnabled||walking||transition||pointers.size||!inViewport||document.hidden||t<orbitAfter||document.querySelector('dialog[open]')){
  lastOrbit=0;return
 }
 if(!lastOrbit){lastOrbit=t;return}
 const elapsed=t-lastOrbit
 if(elapsed<(gl?30:80))return
 lastOrbit=t
 az+=min(elapsed,160)*2*pi/180000
 dirty=true
}
function scale(n){holdOrbit();zoom=clamp(zoom*n,.6,3);dirty=true}
$('plus').onclick=()=>scale(1.2);$('minus').onclick=()=>scale(1/1.2);$('reset').onclick=()=>{holdOrbit();az=.16;alt=.935;zoom=1;dirty=true}
addEventListener('wheel',e=>{if(!e.target.closest('dialog'))e.preventDefault()},{passive:false})
el.onwheel=e=>{if(!walking)scale(Math.exp(-e.deltaY*.001))}
let pointers=new Map(),moved=0,manualDuringTap=false
function gap(){let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function pick(e){
 ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam)
 return ray.intersectObjects(hits,false).find(({object:o})=>{for(;o;o=o.parent)if(!o.visible)return false;return true})
}
el.onpointerdown=e=>{manualDuringTap=manualActive();el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);moved=pointers.size>1?10:0}
el.onpointermove=e=>{
 let last=pointers.get(e.pointerId)
 if(!last){let o=pick(e)?.object;el.style.cursor=o&&(o===floor||o===knot||o.userData.k!=null)?'pointer':'grab';return}
 let dx=e.x-last.x,dy=e.y-last.y;moved+=abs(dx)+abs(dy)
 if(pointers.size===2&&!walking){let d=gap();pointers.set(e.pointerId,e);scale(gap()/max(d,1));return}
 pointers.set(e.pointerId,e)
 if(walking){autoLook=false;arrival=null;yaw-=dx*.005;pitch=clamp(pitch-dy*.005,-1.3,1.3)}
 else{az-=dx*.006;alt=clamp(alt+dy*.005,.19,1.569)}
 dirty=true
}
el.onlostpointercapture=el.onpointercancel=e=>{if(pointers.delete(e.pointerId))holdOrbit()}
el.onpointerup=e=>{
 holdOrbit()
 if(!pointers.delete(e.pointerId)||moved>6||transition)return
 let hit=pick(e);if(!hit)return
 let {object:o,point:p}=hit

 if(o===floor){if(!walking)mode(true,p);else if(!manualDuringTap&&!manualActive())navigate(p.x/expansion,p.z/expansion);return}
 if(o===knot){stopInput();player.set(-8,1.61,-3.37);yaw=0;pitch=.04;mode(true);dirty=true;return}
 if(o.userData.k==null)return
 stopInput();showArt(o.userData.n,o.userData.k)
}
// Cancel the queued walk on the event itself, even between two paint frames.
const movementCodes=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'])
function manualActive(){return pressed.size>0||Object.keys(keys).length>0}
function beginManual(){
 if(pointers.size)manualDuringTap=true
 if(target||arrival!==null)dirty=true
 target=null;route=[];arrival=null;autoLook=false
}
window.addEventListener('keydown',e=>{
 if(!walking||document.querySelector('dialog[open]'))return
 if(e.code==='Escape'){mode(false);return}
 if(!movementCodes.has(e.code)||e.metaKey||e.ctrlKey||e.altKey)return
 e.preventDefault()
 if(e.repeat)return
 beginManual()
 keys[e.code]=1
},true)
window.addEventListener('keyup',e=>{
 if(!keys[e.code])return
 delete keys[e.code]
 beginManual()
},true)
window.addEventListener('pagehide',stopInput)
document.addEventListener('fullscreenchange',stopInput)
let prev=0
function frame(t){
 rotateOverview(t)
 let dt=min(.16,(t-prev)/1000);prev=t
 if(walking&&!transition&&!document.querySelector('dialog[open]')){
 let down=(a,b)=>keys[a]||keys[b]||0
 let f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+jy,r=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+jx
 let dx=r*cos(yaw)-f*sin(yaw),dz=-f*cos(yaw)-r*sin(yaw)
 if(f||r)beginManual()
 if(!target&&arrival!==null){
  let d=arrival-yaw,angle=Math.atan2(sin(d),cos(d))
  yaw+=angle*(1-Math.exp(-dt*6));pitch*=Math.exp(-dt*6);dirty=true
  if(abs(angle)<.005&&abs(pitch)<.005){yaw=arrival;pitch=0;arrival=null}
 }
 if(target){
  dx=target.x-player.x;dz=target.z-player.z
  let len=Math.hypot(dx,dz),step=dt*3.15
  if(autoLook&&len>.15){
   let angle=Math.atan2(-dx,-dz)-yaw
   yaw+=Math.atan2(sin(angle),cos(angle))*(1-Math.exp(-dt*6))
   pitch*=Math.exp(-dt*5)
  }
  let v=min(1,step/max(.0001,len)),x=player.x+v*dx,z=player.z+v*dz
  if(free(x,z)){player.x=x;player.z=z;if(len<=step)target=route.shift()||null}
  else {target=null;route=[]}
  dirty=true
 }else if(dx||dz){
  let v=min(dt,.075)*1.55/max(1,Math.hypot(dx,dz))
  glide(dx*v,dz*v)
  dirty=true
 }
 }
 if(dirty||transition){view();dirty=false}
 requestAnimationFrame(frame)
}
setupRooms();loadCeramics();frame(0);$("loading").remove();document.body.classList.remove("loading")
$('help').onclick=()=>{stopInput();$('guide').showModal()}
document.querySelectorAll('dialog').forEach(d=>{d.querySelector('button').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>keys={}})
if(!document.fullscreenEnabled)$('full').style.display='none'
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
let audio
$('sound').onclick=async()=>{
 if(!audio){
 audio=new AudioContext()
 for(let [i,hz] of [110,164.81,220.15,277.18,329.63,415.3].entries()){
 let osc=audio.createOscillator(),gain=audio.createGain(),mod=audio.createOscillator(),depth=audio.createGain()
 osc.frequency.value=hz;gain.gain.value=.024/(1+i*.25);mod.frequency.value=.035+i*.009;depth.gain.value=gain.gain.value*.88;mod.connect(depth).connect(gain.gain);osc.connect(gain).connect(audio.destination);osc.start();mod.start()
 }await audio.resume()
 }else if(audio.state==='running')await audio.suspend();else await audio.resume()
 $('sound').classList.toggle('active',audio.state==='running')
}
function software(c,camOverride=null){
 const ctx=c.getContext('2d'),cache=new WeakMap(),m=new T.Matrix4(),mv=new T.Matrix4(),vp=new T.Matrix4()
 const frustum=new T.Frustum()
 let W,H,buffer,depth,pixels,fast=false,restore
 function draw(o){
 if(!frustum.intersectsObject(o)||o===air)return
 let g=o.geometry,{position:P,normal:N,uv:UV}=g.attributes,idx=g.index?.array||Array.from({length:P.count},(_,i)=>i)
 mv.multiplyMatrices((camOverride||cam).matrixWorldInverse,o.matrixWorld);m.multiplyMatrices(vp,o.matrixWorld)
 let verts=[]
 for(let i=0;i<P.count;i++){
 let v=new T.Vector4(P.getX(i),P.getY(i),P.getZ(i),1).applyMatrix4(m)
 let p=[v.x,v.y,v.w,UV?.getX(i)||0,UV?.getY(i)||0]
 if(o===knot){
 let n=new V().fromBufferAttribute(N,i).transformDirection(mv)
 let r=new V(0,0,-1).reflect(n)
 p[3]=.5+Math.atan2(r.z,r.x)/(2*pi);p[4]=.5+Math.asin(r.y)/pi
 }else if(g.attributes.color){
 let co=g.attributes.color,light=.62+.58*max(0,-N.getX(i)*.42+N.getY(i)*.74+N.getZ(i)*.48)
 let clr=new T.Color(co.getX(i),co.getY(i),co.getZ(i)).convertLinearToSRGB().multiplyScalar(light)
 p.push(min(255,clr.r*255),min(255,clr.g*255),min(255,clr.b*255))
 }verts.push(p)
 }
 for(let i=0;i<idx.length;i+=3){
 let a=verts[idx[i]],b=verts[idx[i+1]],d=verts[idx[i+2]],mat=Array.isArray(o.material)?o.material[Math.floor(i/6)]:o.material
 if(max(a[2],b[2],d[2])<.035)continue
 if(min(a[2],b[2],d[2])<.035){
 let list=[],prev=d
 for(let v of [a,b,d]){
 if((prev[2]<.035)!=(v[2]<.035))list.push(v.map((x,j)=>x+(prev[j]-x)*(.035-v[2])/(prev[2]-v[2])))
 if(v[2]>=.035)list.push(v);prev=v}
 for(let j=2;j<list.length;j++)tri(list[0],list[j-1],list[j],mat,o===knot)
 }else tri(a,b,d,mat,o===knot)
 }}
 function tri(a,b,c,mat,metal){
 let za=1/a[2],zb=1/b[2],zc=1/c[2],x0=W*.5*(1+a[0]*za),y0=H*.5*(1-a[1]*za),x1=W*.5*(1+b[0]*zb),y1=H*.5*(1-b[1]*zb),x2=W*.5*(1+c[0]*zc),y2=H*.5*(1-c[1]*zc)
 let X=x1-x0,Y=y1-y0,U=x2-x0,F=y2-y0,D=X*F-Y*U
 if(D>=0&&mat.side!==T.DoubleSide&&mat.side!==T.BackSide)return
 let L=max(0,Math.floor(min(x0,x1,x2))),R=min(W-1,Math.ceil(max(x0,x1,x2))),T0=max(0,Math.floor(min(y0,y1,y2))),B=min(H-1,Math.ceil(max(y0,y1,y2)))
 if(L>R||T0>B)return
 let tex=metal?map:mat.map,col=0,data,tw,th
 if(tex){
 let img=tex.image;tw=img.width;th=img.height
 if(!cache.has(img))cache.set(img,new Uint32Array(img.getContext('2d').getImageData(0,0,tw,th).data.buffer))
 data=cache.get(img)
 }else{let k=mat.color.getHex();col=0xff000000|((k&255)<<16)|(k&65280)|(k>>16)}
 let ua=a[3]*za,ub=b[3]*zb,uc=c[3]*zc,va=a[4]*za,vb=b[4]*zb,vc=c[4]*zc
 for(let y=T0;y<=B;y++){
 let s=((L+.5-x0)*F-(y+.5-y0)*U)/D,t=((y+.5-y0)*X-(L+.5-x0)*Y)/D
 for(let x=L,i=y*W+L;x<=R;x++,i++,s+=F/D,t-=Y/D){
 let r=1-s-t
 if(s<-.000001||t<-.000001||r<-.000001)continue
 let z=r*za+s*zb+t*zc
 if(depth[i]>=z)continue
 if(a.length>5){
 let red=r*a[5]+s*b[5]+t*c[5],green=r*a[6]+s*b[6]+t*c[6],blue=r*a[7]+s*b[7]+t*c[7]
 col=0xff000000|(red|0)|(green<<8)|(blue<<16)
 }else if(tex){
 let u=min(tw-1,max(0,tw*(r*ua+s*ub+t*uc)/z|0)),v=min(th-1,max(0,th*(1-(r*va+s*vb+t*vc)/z)|0))
 col=data[v*tw+u]
 if(mat.transparent){
 let f=(col>>>24)/255
 if(!f)continue
 if(pixels[i]){let h=pixels[i],l=1-f;col=0xff000000|((h&255)*l+(col&255)*f)|(((h>>8&255)*l+(col>>8&255)*f)<<8)|(((h>>16&255)*l+(col>>16&255)*f)<<16)}
 }}
 pixels[i]=col;depth[i]=z
 }}}
 return {domElement:c,setPixelRatio(){},setSize(w,h){
 let ratio=min(fast ? .77 : 1.4,Math.sqrt((fast ? 320000 : 1800000)/(w*h)))
 W=c.width=Math.round(w*ratio);H=c.height=Math.round(h*ratio);c.style.width=w+'px';c.style.height=h+'px'
 buffer=ctx.createImageData(W,H);pixels=new Uint32Array(buffer.data.buffer);depth=new Float64Array(W*H)
 },render(scene,cam){
 if(!camOverride&&(transition||target||jx||jy||pointers.size||Object.values(keys).some(Boolean))){if(!fast){fast=true;this.setSize(innerWidth,innerHeight)}clearTimeout(restore);restore=setTimeout(()=>{fast=false;this.setSize(innerWidth,innerHeight);dirty=true},240)}
 pixels.fill(0);depth.fill(0);scene.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 frustum.setFromProjectionMatrix(vp);let trans=[]
 scene.traverseVisible(o=>{if(o.isMesh){if(o.material.transparent)trans.push(o);else draw(o)}})
 trans.forEach(draw);ctx.putImageData(buffer,0,0);if(!camOverride)c.style.background=walking?"#e9f2f9":"transparent"
 }}
}

let studioScene,studioCam,studioRenderer,turntable,orbitX=0,orbitY=0,dragging=null
function drawModel(){
 if(!turntable||!$('art').open||$('spin').hidden)return
 const host=$('spin'),w=host.clientWidth,h=host.clientHeight
 if(!w||!h)return
 studioRenderer.setSize(w,h)
 studioCam.aspect=w/h;studioCam.updateProjectionMatrix()
 let r=turntable.userData.radius*3.28/min(1,w/h)
 studioCam.position.set(r*sin(orbitX)*cos(orbitY),r*sin(orbitY),r*cos(orbitX)*cos(orbitY));studioCam.lookAt(0,0,0);studioCam.updateMatrixWorld()
 studioRenderer.render(studioScene,studioCam)
}
function openModel(key){
 if(!models.has(key))return
 if(!studioRenderer){
  let c=$('spin'),web=c.getContext('webgl2',{antialias:true,alpha:true})
  studioCam=new T.PerspectiveCamera(40,1,.012,30);studioScene=new T.Scene();lights(studioScene)
  studioRenderer=web?new T.WebGLRenderer({canvas:c,context:web,antialias:true,alpha:true}):software(c,studioCam)
  studioRenderer.setPixelRatio(min(devicePixelRatio,2))
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);dragging=[e.clientX,e.clientY]}
  c.onpointermove=e=>{if(!dragging)return;orbitX-=(e.clientX-dragging[0])*.012;orbitY=clamp(orbitY+(e.clientY-dragging[1])*.011,-1.4,1.4);dragging=[e.clientX,e.clientY];drawModel()}
  c.onpointercancel=c.onlostpointercapture=c.onpointerup=()=>dragging=null
  window.addEventListener('resize',drawModel)
 }
 if(turntable)studioScene.remove(turntable)
 turntable=models.get(key).clone()
 let geo=turntable.geometry;geo.computeBoundingSphere()
 turntable.userData.radius=geo.boundingSphere.radius
 turntable.position.copy(geo.boundingSphere.center).multiplyScalar(-1)
 studioScene.add(turntable);orbitX=.21;orbitY=key==='debbie20'?1.02:key==='debbie19'?.55:.21
 $('spin').hidden=false;$('zoomFrame').hidden=true;$('flip').hidden=false;$('flip').textContent='View photograph'
 drawModel()
}
$('flip').onclick=()=>{
 if($('spin').hidden){openModel(byArtist[6][currentArt.k]);return}
 const model=false
 $('spin').hidden=!model;$('zoomFrame').hidden=model
 $('flip').textContent=model?'View photograph':'Rotate 3D model'
 drawModel()
}
