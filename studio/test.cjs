function run(T,collection,source){
let frames=[],width=1250,height=685,draws=0
function check(x,msg){if(!x)throw Error(msg)}
class El{
 constructor(){this.children=[];this.style={};this.classList={toggle(){}};this.clientWidth=width;this.clientHeight=height}
 append(...a){this.children.push(...a)}prepend(){}setPointerCapture(){}
 click(){this.onclick?.({detail:0})}
 getContext(){let grad=()=>({addColorStop(){}});return {createLinearGradient:grad,createRadialGradient:grad,fillRect(){},beginPath(){},moveTo(){},quadraticCurveTo(){},stroke(){}}}
 toDataURL(){return 'data:'}
}
const ids={},document={createElement:()=>new El(),body:new El(),documentElement:{},getElementById:id=>ids[id]??=new El()}
let three={...T,PMREMGenerator:class{fromEquirectangular(){return {texture:null}}},WebGLRenderer:class{
 domElement=new El();setSize(){}setPixelRatio(){}
 render(scene,camera){draws++;scene.updateMatrixWorld();camera.updateMatrixWorld()
 scene.traverseVisible(o=>{check(o.matrixWorld.elements.every(Number.isFinite),'transform')})}
}}
let env={THREE:three,collection,document,window:{},navigator:{language:'en'},ResizeObserver:class{observe(){}},requestAnimationFrame:f=>frames.push(f),innerWidth:width,innerHeight:height,devicePixelRatio:1}
let {states,toys,camera}=Function(...Object.keys(env),source.replace(/\}\)\(\)\s*$/,'return {states,toys,camera}})()').replace('(()=>{','return (()=>{'))(...Object.values(env))
let time=0,step=n=>{while(n--)frames.shift()(time+=50)}
step(1)
for(let i=0;i<5;i++){
 ids.shelf.children[i].click();step(1);let s=states[i]
 let b=new T.Box3().setFromObject(toys[i].root)
 check(b.min.y>-.01&&b.max.y<6,'bounds')
 ids.wind.click();step(5);check(s.key===1,'insert')
 ids.rear.click();step(20);ids.go.click();step(110);check(!s.run&&s.z>0&&!s.energy,'partial')
 ids.home.click()
}
ids.parade.click();for(let n=0;n<14;n++)ids.wind.click();step(5)
check(states.every(s=>s.energy===1),'full')
ids.go.click();step(50);ids.go.click();let z=states[0].z;step(10);check(z===states[0].z,'pause')
ids.go.click();step(450);check(states.every(s=>!s.energy&&!s.run&&s.z>8),'finished')
ids.lang.click();check(document.documentElement.lang==='zh-Hant','lang')
return {draws,distances:states.map(s=>s.z)}
}
const fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8')
console.log(run(require('../three.min.js'),Function(read('robots.js')+';return collection')(),read('studio.js')))
