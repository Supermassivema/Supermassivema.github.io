const $=s=>document.getElementById(s)
const artists=['','Geum Sahong','','Stephen Jones','Min Hea Jung Soo','Cho Chang-hwan','Debbie Doye']
let room=-1,pressed=new Map(),route=[]
function sizeText(d){
 if(d.size)return d.size.join(' × ')+' cm'
 return (d.medium.includes('Ceramic')?'Photo display ≈ ':'Estimated ≈ ')+d.estimate.join(' × ')+' cm'
}
function setupRooms(){
 for(let n=1;n<=7;n++){
 const line=document.createElement('div'),btn=document.createElement('button'),img=new Image(),list=document.createElement('button')
 if(n===2){
  img.src='thumb/geum21.webp';img.alt=''
  btn.innerHTML='<span>02</span>Geum Sahong';btn.prepend(img)
  btn.onclick=()=>{$('directory').close();visit(2)}
  list.className='works';list.textContent='View'
  list.onclick=()=>{$('directory').close();showArt(1,byArtist[1].indexOf('geum21'))}
  line.append(btn,list);$('entries').append(line);continue
 }
 if(n===7){
  img.src='thumb/geum18.webp';img.alt=''
  btn.innerHTML='<span>B</span>일월오봉도';btn.prepend(img)
  btn.onclick=()=>{$('directory').close();visit(7)}
  list.className='works';list.textContent='View'
  list.onclick=()=>{$('directory').close();showArt(1,byArtist[1].indexOf('geum18'))}
  line.append(btn,list);$('entries').append(line);continue
 }
 img.src='thumb/'+byArtist[n][n===1?1:0]+'.webp';img.alt=''
 btn.innerHTML='<span>'+(n<6?'0'+n:n===6?'C':'B')+'</span>'+artists[n];btn.prepend(img)
 btn.onclick=()=>{ $('directory').close();visit(n) }
 list.className='works';list.textContent=byArtist[n].length+' '+'works'
 list.setAttribute('aria-label','Browse '+artists[n])
 list.onclick=()=>{$('directory').close();showArt(n,0)}
 line.append(btn,list);$('entries').append(line)
 }
 $('artists').onclick=()=>{$('directory').showModal();stopInput()}
 $('lobby').onclick=()=>visit(0)
 for(let [label,cell,angle,x,y] of [['Forward','1/2',-45,0,1],['Left','2/1',-135,-1,0],['Right','2/3',45,1,0],['Back','3/2',135,0,-1]]){
 let b=document.createElement('button');b.setAttribute('aria-label',label);b.style.gridArea=cell;b.style.setProperty('--angle',angle+'deg')
 b.onpointerdown=e=>{e.preventDefault();beginManual();b.setPointerCapture(e.pointerId);pressed.set(e.pointerId,{x,y,b});syncPad()}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{pressed.delete(e.pointerId);syncPad()}
 b.oncontextmenu=e=>e.preventDefault();$('pad').append(b)
 }
 window.addEventListener('blur',stopInput);document.addEventListener('visibilitychange',stopInput)
 hint()
}
function syncPad(){
 jx=jy=0
 for(let b of $('pad').children)b.classList.remove('held')
 for(let v of pressed.values()){jx+=v.x;jy+=v.y;v.b.classList.add('held')}
}
function stopInput(){beginManual();pointers.clear();pressed.clear();syncPad();keys={}}
const stops=[[-8.17,6.87,0],[-2.5,-6.35,0],[2.75,-6.35,0],[8.25,-6.35,0],[7,5.55,Math.PI],[-1,-1.38,0],[4.81,.78,.32],[-1,4.97,0]]
const names=['Grand Hall','01 · Geum Sahong','02 · Geum Sahong','03 · Stephen Jones','Oval · Min Hea Jung Soo','Rotunda · Cho Chang-hwan','Court · Debbie Doye','Black Box · Geum Sahong']
function zone(x,z){
 if(x< -5)return 0
 if(z< -3.5)return x<0?1:x<5.5?2:3
 return x<3?(z<4?5:7):z<1.5?6:4
}
function lookAtZone(x,z){
 let n=zone(x,z),[a,b]=[[-8,-4.5],[-2.5,-7.4],[2.75,-7.4],[8.25,-7.4],[7,6.7],[-1,-2.43],[8.51,-1.61],[-1,4]][n]
 return Math.atan2(x-a,z-b)
}
function hint(){
 $('hint').textContent=walking?'Drag to look · Tap the floor to walk · WASD':'Drag to rotate · Select a spot to enter'
 $('lobby').style.display=walking?'flex':'none'
 if(!walking)for(let b of $('entries').children)b.classList.remove('current')
 room=-1
}
function visit(n){
 const [x,z,a]=stops[n];stopInput();player.set(x,1.61,z);yaw=n===0&&cam.aspect<.8?-.11:a;pitch=n===6?-.18:0;mode(true);dirty=true
}
let autoLook=false,currentArt,arrival=null
// Exclude photographed mounts only on these four works. Preserve painted whites.
const mounts={stephen5:[38,53,136,196,214,300],stephen6:[29,42,143,214,203,300],stephen7:[39,52,136,196,212,300],stephen14:[45,43,211,143,300,230]}
function artSurface(img,key){
 const [x,y,w,h,W,H]=mounts[key]||[0,0,1,1,1,1]
 const sx=img.naturalWidth/W,sy=img.naturalHeight/H
 const c=canvas(Math.round(w*sx),Math.round(h*sy),'transparent')
 c.drawImage(img,x*sx,y*sy,w*sx,h*sy,0,0,c.canvas.width,c.canvas.height)
 return c
}
function showArt(n,k){
 const keys=byArtist[n],key=keys[k],data=catalogue[key],d=$('art'),img=$('photo')
 currentArt={n,k}
 $('artistName').textContent=artists[n]
 $('pieceTitle').textContent=data.title
 img.alt=artists[n]+' — '+data.title
 $('zoomFrame').classList.remove('zoomed')
 img.onload=mounts[key]?()=>{
  img.onload=null
  img.src=artSurface(img,key).canvas.toDataURL()
 }:null
 img.src='art/'+key+'.webp'
 $('medium').textContent=[data.medium,(window.siteStatus||{})[data.url.split('/').slice(-2)[0]]==='sold'&&'Sold'].filter(Boolean).join(' · ')
 $('dimensions').textContent=sizeText(data)
 $('origin').href=data.url
 $('origin').textContent='Catalogue ↗'
 $('counter').textContent=(k+1)+' / '+keys.length
 $('status').textContent=n===6?'Estimated photo display size. Object dimensions unavailable.':data.size?'Catalogue dimensions · W × H':'Estimated display size · W × H'
 $('spin').hidden=true;$('zoomFrame').hidden=false;$('flip').hidden=true
 if(!d.open)d.showModal()
 if(n===6){
  $('dimensions').textContent=''
  $('status').textContent='3D form and scale estimated from photographs.'
  $('flip').hidden=!models.has(key);$('flip').textContent='Rotate 3D model'
 }
 d.scrollTop=0
}
function shiftArt(step){
 const {n,k}=currentArt,count=byArtist[n].length
 showArt(n,(k+step+count)%count)
}
$('photo').onclick=()=>{
 const frame=$('zoomFrame')
 const on=frame.classList.toggle('zoomed')
 if(on){frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2}
}
$('prevArt').onclick=()=>shiftArt(-1);$('nextArt').onclick=()=>shiftArt(1)
$('art').onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')shiftArt(e.key==='ArrowRight'?1:-1)}
// Find a route on the walkable floor and straighten it wherever there is clearance.
function clearPassage(a,b){
 if(!free(b.x,b.z))return false

 for(const [cx,cz,w,d,angle=0] of (Math.abs(a.x-b.x)+Math.abs(a.z-b.z)<=.26?around(a.x,a.z):barriers)){
  if(cx<Math.min(a.x,b.x)-w-d-.38||cx>Math.max(a.x,b.x)+w+d+.38||cz<Math.min(a.z,b.z)-w-d-.38||cz>Math.max(a.z,b.z)+w+d+.38)continue
  const [x,z]=localPoint(cx-a.x,cz-a.z,angle),[dx,dz]=localPoint(b.x-a.x,b.z-a.z,angle),r=w+.075,t=d+.075
  let start=0,end=1
  if(!dx){if(Math.abs(x)>=r)continue}
  else {const u=x/dx,v=r/Math.abs(dx);start=Math.max(start,u-v);end=Math.min(end,u+v)}
  if(!dz){if(Math.abs(z)>=t)continue}
  else {const u=z/dz,v=t/Math.abs(dz);start=Math.max(start,u-v);end=Math.min(end,u+v)}
  if(start<end)return false
 }
 return true
}
function navigate(x,z,follow=false){
 autoLook=follow;arrival=null
 route=[];target=null
 if(clearPassage(player,{x,z})){target={x,z};dirty=true;return}
 const cells=new Map(),queue=[player],step=.25
 let best=player,dist=Infinity
 for(let i=0;i<queue.length;i++){
  let p=queue[i],val=(x-p.x)**2+(z-p.z)**2
  if(val<dist){best=p;dist=val}
  if(dist<.032)break
  for(let [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
   let a=p.x+u*step,b=p.z+v*step,id=Math.round(a*4)*128+Math.round(b*4)
   if(cells.has(id)||!clearPassage(p,{x:a,z:b}))continue
   cells.set(id,true);queue.push({x:a,z:b,parent:p})
  }
 }
 let path=[]
 for(let p=best;p!==player;p=p.parent)path.push(p)
 if(free(x,z)&&clearPassage(best,{x,z}))path.unshift({x,z})
 let p=player
 while(path.length){
  let i=path.findIndex(b=>clearPassage(p,b));if(i<0)break
  p=path[i];route.push({x:p.x,z:p.z});path.length=i
 }
 target=route.shift()||null;dirty=true
}
const plan=$('plan'),g=plan.getContext('2d')
const planLabels=[[-8,0],[-2.5,-5.5],[2.75,-5.5],[8.25,-5.5],[7,4.28],[-1,.25],[7,-1],[-1,5.52]]
function updatePlan(){
 let n=zone(player.x,player.z)
 if(n!==room){
  room=n;updateNote(n);$('here').textContent=names[n]
  $('lobby').style.display=n?'flex':'none'
  for(let [i,b] of Array.from($('entries').children).entries())b.classList.toggle('current',i+1===n)
 }
 g.setTransform(19,0,0,19,224,160);g.clearRect(-12,-9,24,18)
 for(let [x,z,w,d,c] of [[-11,-7.5,22,15,'#f6f4ee'],[-5,-7.5,5,4,'#eadad1'],[0,-7.5,5.5,4,'#e0e7d8'],[5.5,-7.5,5.5,4,'#dce6ef'],[3,-3.5,8,5,'#dbe5d0'],[3,1.5,8,6,'#e2ebef'],[-5,4,8,3.5,'#403f3d']]){g.fillStyle=c;g.fillRect(x,z,w,d)}
 for(let [x,z,w,d,a=0] of barriers){
  g.save();g.translate(x,z);g.rotate(-a);g.fillStyle=w>.22&&d>.22?'#aaa79f':'#292927';g.fillRect(-w-.035,-d-.035,w*2+.07,d*2+.07);g.restore()
 }
 g.font='bold 1.13px Arial';g.textAlign='center'
 for(let [i,[x,z]] of planLabels.entries()){g.fillStyle=i===7?'white':'#484741';g.fillText(['H','01','02','03','04','05','C','B'][i],x,z+.4)}
 if(target){
  g.strokeStyle='#e84227';g.lineWidth=.16;g.beginPath();g.moveTo(player.x,player.z)
  for(let p of [target,...route])g.lineTo(p.x,p.z)
  g.stroke()
 }
 g.save();g.translate(player.x,player.z);g.rotate(-yaw)
 g.fillStyle='#ef4525';g.strokeStyle='white';g.lineWidth=.13;g.beginPath();g.moveTo(0,-1);g.lineTo(.64,.6);g.lineTo(0,.36);g.lineTo(-.64,.6);g.closePath();g.fill();g.stroke();g.restore()
}
plan.onclick=e=>{
 if(manualActive())return
 const r=plan.getBoundingClientRect()
 const x=((e.clientX-r.left)/r.width-.5)*448/19,z=((e.clientY-r.top)/r.height-.5)*320/19
 let n=planLabels.findIndex(([u,v])=>Math.hypot(x-u,z-v)<1.19)
 if(n<0){navigate(x,z,true);return}
 let [u,v,a]=stops[n]
 navigate(u,v,true);arrival=a
}
