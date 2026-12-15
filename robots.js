function collection(T){
const pi=Math.PI, sides=[-1,1], shapes={}
function mat(color,metalness=.88,roughness=.21){return new T.MeshStandardMaterial({color,metalness,roughness})}
const chrome=mat(0xe1e7ec,.99,.14),gold=mat(0xffc361),black=mat(0x19232d,.65,.32),dark=mat(0x080e14,.2,.4),ivory=mat(0xffefcd,.21)
function put(p,o,x,y,z,n){p.add(o);o.position.set(x,y,z);o.name=n;return o}
function joint(p,x,y,z,n){return put(p,new T.Group(),x,y,z,n)}
function mesh(p,x,y,z,m,k,f){return put(p,new T.Mesh(shapes[k]??=f(),m),x,y,z,k.split(',')[0])}
// Warp evenly spaced face grids around a smaller rectangular core.
function box(p,x,y,z,w,h,d,m,r=.045){
 r=Math.min(r,w*.48,h*.48,d*.48)
 return mesh(p,x,y,z,m,['Tin',w,h,d,r].join(),()=>{
 let n=r>.06?10:4,g=new T.BoxGeometry(w,h,d,n,n,n),a=g.attributes.position,b=g.attributes.normal,v=new T.Vector3(),q=v.clone(),hi=new T.Vector3(w/2-r,h/2-r,d/2-r),lo=hi.clone().negate()
 for(let i=0;i<a.count;i++){
 v.fromBufferAttribute(a,i)
 for(const [j,l] of [['x',w],['y',h],['z',d]])if(Math.abs(v[j])>1e-7)v[j]=Math.sign(v[j])*(l/2-r+Math.abs(v[j])*2*r/l)
 q.copy(v).clamp(lo,hi);v.sub(q).normalize();b.setXYZ(i,v.x,v.y,v.z);q.addScaledVector(v,r);a.setXYZ(i,q.x,q.y,q.z)
 }return g})
}
function disc(p,x,y,z,r,d,m,axis='z'){
 let o=mesh(p,x,y,z,m,'Lathe,'+(r>.15),()=>new T.CylinderGeometry(1,1,1,r>.15?48:20))
 o.scale.set(r,d,r);if(axis=='z')o.rotation.x=pi/2;if(axis=='x')o.rotation.z=pi/2;return o
}
function ball(p,x,y,z,r,m){let o=mesh(p,x,y,z,m,'Lens',()=>new T.SphereGeometry(1,32,20));o.scale.setScalar(r);return o}
function rim(p,x,y,z,r,t,m){return mesh(p,x,y,z,m,['Bead',r,t].join(),()=>new T.TorusGeometry(r,t,10,48))}
function screw(p,x,y,z){disc(p,x,y,z,.052,.035,chrome);box(p,x,y,z+.018,.082,.014,.006,dark).rotation.z=x*y*4+.45}
function gear(p,x,y,N,m){
 let g=joint(p,x,y,0,'Wheel '+N),r=N*.023
 mesh(g,0,0,0,m,'Gear,'+N,()=>{
 let s=new T.Shape()
 for(let i=0;i<N;i++)for(let [f,h] of [[0,-1],[.14,1],[.42,1],[.56,-1]]){
 let a=2*pi*(i+f)/N,l=r+h*.014;s[i+f?'lineTo':'moveTo'](l*Math.cos(a),l*Math.sin(a))}
 for(let i=0;i<6;i++){let h=new T.Path();h.absarc(.61*r*Math.cos(i*pi/3),.61*r*Math.sin(i*pi/3),r*.19,0,2*pi,true);s.holes.push(h)}
 return new T.ExtrudeGeometry(s,{depth:.043,bevelThickness:.004,bevelSize:.003,bevelSegments:1,curveSegments:7})})
 rim(g,0,0,.046,r*.86,.009,m);disc(g,0,0,.04,r*.26,.06,black);screw(g,0,0,.08);return g
}
return [
 ['Atlas','擎天',0xd4e1ea,0xb82619,0x16374a,0xff3812,2.17,1.72,1.11],
 ['Sputnik','星旅',0x1658b5,0xffab27,0xd1e6ef,0x5effff,1.87,1.53,.96],
 ['Furnace','熔爐',0xbe2217,0x292b32,0xffb944,0xff9a18,2.24,1.48,.94],
 ['Mercury','水星',0xffecd0,0xca6737,0x137579,0x65ffee,1.65,1.44,1.25],
 ['Titan','泰坦',0x344256,0xd99b40,0x88231a,0xff3322,2.47,1.98,.84]
].map(([name,cn,c,a,b,l,W,H,J],i)=>{
 let M=mat(c,i?.53:.96,i?.255:.18),A=mat(a,i>2?.84:.51),B=mat(b,.62),L=mat(l,.25,.16),height=i===3?1.56:1.24
 L.emissive.setHex(l)
 let root=new T.Group();root.name=name
 let body=joint(root,0,height,0,'Cabinet'),head=joint(body,0,2.25,0,'Head'),arms=[],legs=[],doors=[],wheels=[]
 box(body,0,1,0,W,2,1.19,M,.16)
 for(let y of [.09,1.91])box(body,0,y,0,W+.035,.105,1.205,chrome)
 box(body,0,-.05,0,W*.86,.22,1.02,B,.08)
 disc(body,0,2.1,0,.39,.26,black,'y')
 for(let y of [2.04,2.15])disc(body,0,y,0,.43,.07,chrome,'y')
 box(head,0,J/2,0,H,J,1.06,M,.155)
 box(head,0,.054,0,H-.04,.099,1.055,chrome)
 box(head,0,J*.62,.51,H*.9,J*.45,.1,i===3?B:black,.085)
 box(head,0,J*.889,.42,H*.98,.077,.35,i===4?A:chrome)
 for(let s of sides){
 for(let [off,r,m] of [[0,.297,black],[.065,.256,chrome],[.122,.195,A],[.166,.096,gold]])disc(head,s*(H/2+off),J*.55,0,r,.088,m,'x')
 let x=s*H*.218,y=J*.62,r=J*.157
 if(i===4)box(head,x,y,.58,.54,.103,.055,L).rotation.z=s*.13
 else{
 disc(head,x,y,.59,r*1.23,.1,i===2?gold:chrome);rim(head,x,y,.65,r,.028,A)
 ball(head,x,y,.646,r*.88,L).scale.z=.085;ball(head,x-.035,y+.042,.72,.028,ivory)}
 }
 box(head,0,J*.235,.526,H*.55,.205,.07,black)
 for(let k=-5;k<=5;k++)box(head,k*H*.046,J*.235,.569,.038,.158,.027,chrome)
 if(i===1||i===3)ball(head,0,J-.04,0,.48,i===1?chrome:A).scale.y=.315
 let radar=joint(head,0,J,0,'Aerial')
 if(i===1){
 disc(radar,0,.3,0,.045,.42,gold,'y');box(radar,0,.51,0,.94,.08,.09,chrome)
 for(let s of sides)ball(radar,s*.47,.51,0,.105,A)
 }else if(i!==4){
 for(let s of i===0?sides:[0]){
 let x=s*.61,y=i===3?.62:.33
 disc(radar,x,y/2,0,.031,y,chrome,'y');disc(radar,x,.045,0,.101,.1,black,'y');ball(radar,x,y,0,.093,A)}
 }else for(let k=-3;k<=3;k++)box(head,k*.18,J,0,.087,.128,.83,B)
 let dial=joint(body,0,1.19,.616,'Instrument'),needle=joint(dial,0,0,.094,'Meter')
 box(body,0,1,.59,W-.27,1.59,.116,i===0?B:A,.093)
 for(let s of sides)for(let t of sides)screw(body,s*(W/2-.25),1+t*.675,.652)
 if(i===2){
 disc(dial,0,0,.041,.59,.075,dark);rim(dial,0,0,.09,.59,.047,gold)
 gear(needle,0,0,24,gold)
 }else if(i===1){
 disc(dial,0,0,.05,.515,.07,B);rim(dial,0,0,.11,.49,.03,chrome)
 for(let j=0;j<3;j++){let ring=rim(needle,0,0,.035,.43,.018,M);ring.scale.y=.41;ring.rotation.z=j*pi/3}
 ball(needle,0,0,.084,.106,A)
 }else{
 disc(dial,0,0,.06,.49,.068,ivory);rim(dial,0,0,.101,.48,.041,gold)
 for(let k=-12;k<=12;k++){let t=k*.173;box(dial,.376*Math.sin(t),.376*Math.cos(t),.104,.019,k%3?.053:.106,.012,k>7?A:dark).rotation.z=-t}
 box(needle,0,.106,.038,.036,.498,.02,i===0?A:B);disc(dial,0,0,.15,.07,.058,gold)
 for(let s of sides)box(dial,s*.142,-.18,.106,.203,.035,.012,black)
 }
 for(let k=-2;k<=2;k++){disc(body,k*.206,.427,.668,.08,.05,chrome);ball(body,k*.206,.427,.694,.056,k%2?black:L)}
 if(i===4)for(let s of sides){
 let d=joint(body,s*.805,1.15,.83,'Shutter');doors.push(d)
 box(d,-s*.4,0,0,.793,1.24,.089,M)
 for(let j=-2;j<=2;j++)box(d,-s*.4,j*.17,.055,.54,.074,.068,A)}
 for(let s of sides){
 let arm=joint(body,s*(W/2+.29),1.645,0,'Arm');arms.push(arm)
 disc(arm,-s*.19,0,0,.245,.496,black,'x')
 box(arm,0,-.05,0,.55,.61,.788,i===0?A:M,.119)
 disc(arm,s*.28,0,0,.23,.062,chrome,'x');disc(arm,s*.321,0,0,.158,.048,B,'x')
 disc(arm,0,-.69,0,.212,.92,black,'y')
 for(let k=0;k<7;k++)disc(arm,0,-.346-k*.106,0,.251,.067,chrome,'y')
 box(arm,0,-1.243,0,.54,.54,.66,i===4?A:M,.086)
 box(arm,0,-1.45,0,.56,.104,.669,chrome)
 for(let t of sides){box(arm,0,-1.667,t*.191,.184,.413,.145,black).rotation.x=-t*.29;box(arm,0,-1.846,t*.174,.18,.106,.17,black)}
 let leg=joint(root,s*W*.219,0,0,'Foot');legs.push(leg)
 box(leg,0,height*.55,0,.501,height,.594,black)
 for(let k=0;k<5;k++)box(leg,0,height-.096-k*.111,0,.595,.078,.698,chrome)
 box(leg,0,.542,0,.644,height-.61,.768,M,.086)
 box(leg,0,.25,.124,W*.383,.421,1.176,i===0?A:B,.118)
 box(leg,0,.083,.124,W*.397,.112,1.185,black)
 for(let t of sides)wheels.push(disc(leg,0,.133,t*.35+.115,.133,W*.398,dark,'x'))
 for(let j=-1;j<=1;j++)box(leg,j*.128,.26,.712,.05,.179,.021,chrome)
 }
 box(body,0,1,-.608,1.518,1.702,.052,black)
 let back=joint(body,0,1,-.645,'Movement');back.rotation.y=pi
 let gears=[gear(back,-.322,.322,16,gold),gear(back,.322,.322,12,chrome),gear(back,.322,-.322,16,gold),gear(back,-.322,-.322,12,gold)]
 for(let j=0;j<2;j++)box(back,0,-.776+j*.032,.03,.69,.026,.036,chrome)
 for(let s of sides)screw(back,.6*s,-.699,.045)
 let lid=joint(body,0,1,-.81,'Cover')
 box(lid,0,0,0,1.584,1.76,.081,M,.038)
 for(let k=-3;k<=3;k++)box(lid,0,k*.128,-.052,.97,.066,.066,black)
 for(let s of sides)for(let t of sides)disc(lid,s*.673,t*.736,-.049,.059,.038,gold)
 let socket=joint(body,W/2,.543,-.33,'Arbor');socket.rotation.y=pi/2
 disc(socket,0,0,0,.19,.107,black);rim(socket,0,0,.074,.132,.036,gold)
 let key=joint(socket,0,0,0,'Key')
 disc(key,0,0,.551,.073,1.1,gold)
 box(key,0,0,1.035,.109,.295,.305,gold)
 for(let s of sides)rim(key,0,s*.22,1.172,.198,.059,gold).rotation.y=pi/2
 function pose(t,power,open,insert,winding,amount){
 let v=Math.sin(t),u=Math.cos(t),rolling=i===3
 body.position.y=height+(rolling?0:.042*v*v)
 body.rotation.z=rolling?0:v*.045;head.rotation.y=Math.sin(t*.42)*.22
 arms.forEach((arm,j)=>{let s=j?1:-1;arm.rotation.x=-.21+s*v*.41-(j?insert*.6:0);arm.rotation.z=s*.134
 let foot=legs[j];foot.position.y=rolling?0:Math.max(0,s*u)*.173*Math.min(t*2,1);foot.position.z=rolling?0:s*v*.268})
 for(let w of wheels)w.rotation.y=t*2
 radar.rotation.y=i===1?t*1.7:0;needle.rotation.z=i===2?-t*1.65:i===1?t:.98-2*amount
 doors.forEach((d,j)=>d.rotation.y=(j?1:-1)*1.52*(.5-.5*Math.cos(.46*t)))
 gears.forEach((g,j)=>g.rotation.z=(t+winding*.3)*[1,-16/12,1,-16/12][j]+[0,.15,0,.15][j])
 lid.visible=open<.99;lid.position.z=-.81-open*.75;lid.position.y=1-open*2.8
 key.visible=insert>.005;key.position.z=(1-insert)*.59;key.rotation.z=-winding
 L.emissiveIntensity=.37+power*(i===2?1.2+Math.sin(t*9):.54)
 }
 pose(0,0,0,0,0,0)
 return {root,pose,name,cn,key}
})
}