const fs=require('node:fs'),T=require('../three.min.js')
const read=p=>fs.readFileSync(p,'utf8')
const models=Function('T',read('robots.js')+';return collection(T)')(T)
fs.writeFileSync('Window-Playing-V.html',read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>'<script>'+read(p)+'</script>'))
let shapes={},materials={},objects=[]
for(let [i,r] of models.entries()){
 r.pose(0,0,0,1,0,0)
 r.root.position.x=6*(i-2)
 r.root.traverse(o=>{
 let geo=o.geometry,m=o.material
 if(geo&&!shapes[geo.id]){
 let v=geo.attributes.position.array
 shapes[geo.id]={verts:Array.from(v,x=>+x.toFixed(6)),faces:geo.index?Array.from(geo.index.array):Array.from({length:v.length/3},(_,j)=>j)}
 }
 if(m)materials[m.id]={color:m.color.toArray().map(x=>x**2.2),metal:m.metalness,rough:m.roughness}
 objects.push({id:o.id,name:o.name,parent:o.parent?.id,geo:geo?.id,mat:m?.id,pos:o.position.toArray(),rot:o.quaternion.toArray(),scale:o.scale.toArray(),i})
 })
}
fs.writeFileSync('studio/parts.json',JSON.stringify({shapes,materials,objects}))
