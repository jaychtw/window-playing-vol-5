function escapement(){
 return {energy:0,angle:0,z:0,run:false,key:0,turn:0,
 wind(n){this.run=false;let e=this.energy;this.energy=Math.min(1,e+n/(1+.72*e));this.turn+=(this.energy-e)*Math.PI*8},
 tick(dt,i){
 this.key=Math.max(0,Math.min(1,this.key+dt*6*(this.energy&&!this.run?1:-1)))
 if(!this.run||this.key>0)return 0
 let speed=Math.min(1,.23+this.energy*4),before=this.energy
 this.energy=Math.max(0,before-dt*speed/[11,10,12,9,13][i])
 let step=(before-this.energy)*[68,79,58,54,51][i]
 this.angle+=step;this.z+=step*(i==3?.34:.17)
 if(!this.energy)this.run=false
 return step
 }}
}
(()=>{
const T=THREE,$=id=>document.getElementById(id),stage=$('stage'),pi=Math.PI,clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
let zh=navigator.language.startsWith('zh'),tr=(a,b)=>zh?b:a
let renderer
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})}catch(e){stage.textContent=tr('WebGL is required.','需要 WebGL。');return}
const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.06,260)
stage.prepend(canvas);renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14
function surface(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');draw(g,w,h)
 let tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;return tex
}
let pm=new T.PMREMGenerator(renderer),env=[]
function studio(i){
 let map=surface(1024,512,g=>{
 let grad=g.createLinearGradient(0,0,0,512)
 ;['#9fb3ba','#d5d6ce','#171e23','#342521','#ac8970'].forEach((c,j)=>grad.addColorStop(j/4,c))
 g.fillStyle=grad;g.fillRect(0,0,1024,512)
 for(let x of [0,188,371,630,811,944]){
 g.fillStyle='#070c12';g.fillRect(x,60,67,362);g.fillStyle=i?'#dcedff':'#fff1d7';g.fillRect(x+62,68,x===371?125:22,302);g.fillRect(x+92,106,5,262)}
 g.fillStyle='white';g.fillRect(40,126,428,29);g.fillRect(570,340,384,51)
 })
 let rt=pm.fromEquirectangular(map);map.dispose();return rt.texture
}
let lamp=new T.DirectionalLight(0xffedd2,1.54),rim=new T.DirectionalLight(0xbdeaff,1.72)
scene.add(lamp,rim,new T.HemisphereLight(0xfffcf2,0xab8263,.48));rim.position.set(4,3,-4)
let mode=0
function lighting(){scene.environment=env[mode]??=studio(mode);lamp.color.setHex(mode?0xd9edff:0xffe4c3);lamp.position.set(mode?4:-4,5,5)}
lighting()
let toys=collection(T),states=toys.map(escapement)
const shade=surface(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#080301ee');a.addColorStop(.45,'#07040192');a.addColorStop(1,'#0000');g.fillStyle=a;g.fillRect(0,0,128,128)})
function plane(p,w,h,y,map,opacity=1){
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity,toneMapped:false}));o.rotation.x=-pi/2;o.position.y=y;p.add(o);return o
}
let table=plane(scene,84,84,-.025,surface(2048,2048,(g,w,h)=>{
 g.fillStyle='#74503d';g.fillRect(0,0,w,h)
 for(let k=0;k<19000;k++){
 let x=Math.random()*w,y=Math.random()*h;g.strokeStyle=Math.random()<.5?'#ffc3831a':'#27101026';g.beginPath();g.moveTo(x-410,y);g.quadraticCurveTo(x,y+Math.random()*9-4,x+410,y);g.stroke()}
 for(let k=0;k<h;k+=93){g.fillStyle='#180b0855';g.fillRect(0,k,w,1);g.fillStyle='#efc38a40';g.fillRect(0,k+1,w,1)}
 let a=g.createRadialGradient(1024,1024,0,1024,1024,970);a.addColorStop(0,'#fff');a.addColorStop(.22,'#fffffff0');a.addColorStop(.6,'#ffffff50');a.addColorStop(1,'#fff0');g.globalCompositeOperation='destination-in';g.fillStyle=a;g.fillRect(0,0,w,h)
}));table.renderOrder=-5
let portraits=[]
renderer.setSize(144,160,false);camera.aspect=.9;camera.updateProjectionMatrix()
table.visible=false
toys.forEach((r,i)=>{
 scene.add(r.root);camera.position.set(1.23,4.69,5.95);camera.lookAt(0,i===3?4.13:3.68,0);renderer.render(scene,camera)
 let btn=document.createElement('button'),img=document.createElement('img'),label=document.createElement('span')
 img.alt='';img.src=canvas.toDataURL();btn.append(img,label);$('shelf').append(btn);portraits.push({btn,label});btn.onclick=()=>select(i)
 plane(r.root,5.2,2.68,.008,shade,.82);for(let s of [-1,1])plane(r.root,1.7,1.94,.016,shade).position.x=s*.47
 r.root.visible=false
})
table.visible=true
let index=0,all=false,back=false,spin=false,sound=true,audio,cover=0,yaw=.48,tilt=.17,zoom=1,pan=0,goal=null,held=false,wait=0,width,height,compact,dirty=true
const active=()=>all?states:[states[index]]
function update(){
 let r=toys[index],s=states[index],a=active(),running=a.some(x=>x.run),e=a.reduce((sum,x)=>sum+x.energy,0)/a.length
 $('title').innerHTML=tr('Window Playing','櫥窗玩趣')+' <small>'+tr('Vol. V','第五輯')+'</small>'
 $('name').textContent=zh?r.cn:r.name
 $('edition').textContent=tr('Clockwork  /  0','發條機器人  /  0')+(index+1)
 $('finish').textContent=(zh?['銀鉻・重步','鈷藍・旋轉天線','朱紅・飛輪','象牙白・滑行','槍灰・雙扉']:['Chrome · Heavy step','Cobalt · Rotary aerial','Vermilion · Flywheel','Ivory · Roller drive','Gunmetal · Twin shutters'])[index]
 $('parade').textContent=all?tr('Solo','單獨'):tr('Parade','列隊')
 $('light').textContent=mode?tr('Cool','冷光'):tr('Warm','暖光')
 $('audio').textContent=sound?tr('Sound','音效'):tr('Muted','靜音')
 $('lang').textContent=zh?'EN':'繁'
 $('rear').textContent=back?tr('Close back','裝回背板'):tr('Open back','拆背板')
 $('spin').textContent=spin?tr('Stop orbit','停止環繞'):tr('Orbit','環繞')
 $('home').textContent=tr('Reset','重置');$('photo').textContent=tr('Photo','拍照')
 $('wind').textContent=all?tr('Wind all','全部上鍊'):tr('Wind key','上發條')
 $('go').textContent=running?tr('Pause','暫停'):tr('Release','放行')
 $('go').disabled=!e;$('charge').textContent=tr('Spring ','發條 ')+Math.round(e*100)+'%';$('fill').style.width=e*100+'%'
 $('help').textContent=tr('Hold to wind   ·   Drag to turn   ·   Scroll to zoom','長按上鍊　拖曳旋轉　滾動縮放')
 portraits.forEach(({btn,label},i)=>{label.textContent=zh?toys[i].cn:toys[i].name;btn.classList.toggle('on',!all&&i===index)})
 document.documentElement.lang=zh?'zh-Hant':'en';document.body.classList.toggle('wide',all||zoom>1.36)
 dirty=true
}
function resize(){
 width=stage.clientWidth;height=Math.max(1,stage.clientHeight);compact=innerWidth<=760||innerHeight<=540
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(width,height);camera.aspect=width/height;dirty=true
}
new ResizeObserver(resize).observe(stage)
function select(i,parade=false){
 windingPointer=null;held=false;all=parade;index=i;back=spin=false;goal=null;cover=pan=0;yaw=all?.17:.48;tilt=all?.36:.17;zoom=1
 states.forEach(s=>s.run=false);update()
}
function startAudio(){if(!sound||!window.AudioContext)return;audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}
function tick(freq,len=.051,volume=.046){
 if(!sound||!audio)return
 for(let r of [1,2.63]){
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.frequency.value=freq*r;g.gain.setValueAtTime(volume/r,t);g.gain.exponentialRampToValueAtTime(.0001,t+len/r);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+len)}
}
function wind(n){
 active().forEach(s=>s.wind(n));tick(1150+states[index].energy*480);update()
}
$('wind').onpointerdown=e=>{e.preventDefault();startAudio();$('wind').setPointerCapture(e.pointerId);held=true;wait=.27;wind(.15)}
$('wind').onlostpointercapture=$('wind').onpointercancel=$('wind').onpointerup=()=>held=false
$('wind').onclick=e=>{if(!e.detail){startAudio();wind(.15)}}
$('go').onclick=()=>{startAudio();held=false;let run=!active().some(s=>s.run);active().forEach(s=>s.run=run&&s.energy>0);tick(390,.12);update()}
$('rear').onclick=()=>{back=!back;spin=false;goal=back?pi+.18:.48;tilt=.13;pan=0;zoom=back&&!all?1.57:1;update()}
$('parade').onclick=()=>select(index,!all)
$('home').onclick=()=>{active().forEach(s=>Object.assign(s,escapement()));select(index,all)}
$('lang').onclick=()=>{zh=!zh;update()}
$('light').onclick=()=>{mode=1-mode;lighting();update()}
$('audio').onclick=()=>{sound=!sound;startAudio();tick(900);update()}
$('spin').onclick=()=>{goal=null;spin=!spin;update()}
$('photo').onclick=()=>{draw();let link=document.createElement('a');link.download=(all?'Parade':toys[index].name)+'.png';link.href=canvas.toDataURL();link.click()}
let windingPointer=null,center,previous
let fingers=new Map(),dist=()=>{let [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);let rect=canvas.getBoundingClientRect(),key=toys[index].key
 if(!all&&states[index].key===1){
 let ray=new T.Raycaster();ray.setFromCamera({x:(e.x-rect.left)/width*2-1,y:1-(e.y-rect.top)/height*2},camera)
 let v=key.localToWorld(new T.Vector3(0,0,1.17)).project(camera)
 center={x:rect.left+(1+v.x)*width/2,y:rect.top+(1-v.y)*height/2}
 if(ray.intersectObject(key,true).length||Math.hypot(e.x-center.x,e.y-center.y)<30){
 startAudio();windingPointer=e.pointerId;previous=Math.atan2(e.y-center.y,e.x-center.x);spin=false;goal=null;return}
 }
 fingers.set(e.pointerId,e);spin=false;goal=null;update()}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{fingers.delete(e.pointerId);if(e.pointerId===windingPointer)windingPointer=null}
canvas.onpointermove=e=>{
 if(windingPointer===e.pointerId){
 let a=Math.atan2(e.y-center.y,e.x-center.x),d=a-previous;previous=a
 let s=states[index],before=Math.floor(s.turn*3)
 s.wind(Math.max(0,Math.atan2(Math.sin(d),Math.cos(d)))/(8*pi))
 if(Math.floor(s.turn*3)>before)tick(1200);update();return}
 let last=fingers.get(e.pointerId);if(!last)return
 let d=fingers.size===2?dist():0;fingers.set(e.pointerId,e)
 if(d)zoom=clamp(zoom*dist()/d,.55,3.6)
 else{yaw-=(e.x-last.x)*.009;let dy=e.y-last.y;if(e.shiftKey||zoom>1.65)pan=clamp(pan+dy*.006,-2.5,2.5);else tilt=clamp(tilt+dy*.008,-.65,1.45)}
 update()
}
canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0014),.55,3.6);update()}
window.onkeydown=e=>{if(e.altKey||e.ctrlKey||e.metaKey)return
 if(/^[1-5]$/.test(e.key))select(+e.key-1)
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){yaw+=e.key==='ArrowLeft'?-.1:.1;dirty=true}
 let id={w:'wind',r:'go',b:'rear',p:'parade',Escape:'home'}[e.key];if(id)$(id).click()}
function draw(){
 let z=all?states.reduce((n,s)=>n+s.z,0)/5:states[index].z
 toys.forEach((r,i)=>{
 let s=states[i];r.root.visible=all||index===i;if(!r.root.visible)return
 r.root.position.set(all?(i-2)*5.5:0,0,s.z)
 r.pose(s.angle,+s.run,cover,s.key,s.turn,s.energy)
 })
 table.position.z=6
 let asp=width/height,offset=compact||all||zoom>1.36?0:.119
 let size=all?Math.max(18,33/asp):Math.max(index===3?7.75:6.85,(compact?6.2:7.8)/asp)
 let radius=size/(2*Math.tan(16*pi/180)*zoom),y=(all?2.3:index===3?2.84:2.47)+pan
 camera.setViewOffset(width,height,-width*offset,compact&&!all?height*.008:0,width,height)
 camera.position.set(Math.sin(yaw)*Math.cos(tilt)*radius,y+Math.sin(tilt)*radius,z+Math.cos(yaw)*Math.cos(tilt)*radius);camera.lookAt(0,y,z)
 renderer.render(scene,camera);dirty=false
}
let last=0
function frame(now){
 let dt=Math.min(.075,(now-last)/1000);last=now
 if(held&&(wait-=dt)<=0&&active().some(s=>s.energy<1)){wind(.046);wait=.066+states[index].energy*.055}
 if(goal!==null){let delta=Math.atan2(Math.sin(goal-yaw),Math.cos(goal-yaw));yaw+=delta*(1-Math.exp(-dt*7));if(Math.abs(delta)<.003)goal=null;dirty=true}
 if(spin){yaw+=dt*.44;dirty=true}
 if(cover!==+back){cover+=clamp(+back-cover,-dt*3,dt*3);dirty=true}
 let moving=false
 states.forEach((s,i)=>{
 if(!all&&index!==i)return
 let key=s.key,run=s.run,step=s.tick(dt,i)
 if(key!==s.key||run)moving=true
 if(step&&(!all||i===index)){
 if(Math.floor(s.angle/pi)!==Math.floor((s.angle-step)/pi))tick(i===3?680:213+17*i,.094,.055)
 if(Math.floor(s.angle*3)!==Math.floor((s.angle-step)*3))tick(1370,.021,.012)
 if(!s.run)tick(315,.16)}
 })
 if(moving){dirty=true;let list=active(),level=list.reduce((n,s)=>n+s.energy,0)/list.length;$('charge').textContent=tr('Spring ','發條 ')+Math.round(level*100)+'%';$('fill').style.width=level*100+'%';if(!level)update()}
 if(dirty)draw()
 requestAnimationFrame(frame)
}
resize();select(0);requestAnimationFrame(frame)
})()