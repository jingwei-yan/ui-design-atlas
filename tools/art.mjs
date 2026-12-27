// Three parametric sculptures for the original page templates. Rasterized with a z-buffer.
import sharp from 'sharp'
import {writeFileSync} from 'node:fs'
const {cos,sin,hypot,abs,pow,max,exp,PI}=Math
const tau=2*PI
const norm=a=>{const len=hypot(...a);return a.map(x=>x/len)}
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const turn=([x,y,z],t,p)=>{
 const a=x*cos(p)-z*sin(p),b=z*cos(p)+x*sin(p)
 return [a*cos(t)-y*sin(t),a*sin(t)+y*cos(t),b]
}
async function render(k){
 const path=t=>{
   if(!k)return turn([(2+.89*cos(3*t))*cos(2*t),(2+.89*cos(3*t))*sin(2*t),1.12*sin(3*t)],-.33,.62)
   if(k===1)return turn([2*cos(t),1.9*sin(t),1.32*sin(3*t+.25)],.46,1.10)
   return turn([2.0*cos(t),1.48*sin(2*t),1.2*sin(t)],-.87,.38)
 }
 const W=2200,out=Buffer.alloc(W*W*4),depth=new Float32Array(W*W).fill(-1e5)
 const track=Array.from({length:168},(_,i)=>path(i*tau/168))
 const radius=[.77,.89,.75][k]
 const box=[0,1].map(i=>[Math.min(...track.map(v=>v[i])),Math.max(...track.map(v=>v[i]))])
 const sc=W/(max(...box.map(([a,b])=>b-a))+radius*2.25)
 const [mx,my]=box.map(([a,b])=>(a+b)/2)
 function tri(a,b,c){
   const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),x1=Math.min(W-1,Math.floor(max(a[0],b[0],c[0])))
   const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),y1=Math.min(W-1,Math.floor(max(a[1],b[1],c[1])))
   const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],m=1/(dx*ey-dy*ex)
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
     const u=((x-a[0])*ey-(y-a[1])*ex)*m,v=((y-a[1])*dx-(x-a[0])*dy)*m,w=1-u-v
     if(u<0||v<0||w<0)continue
     const q=y*W+x,z=w*a[2]+u*b[2]+v*c[2]
     if(z<depth[q])continue
     depth[q]=z
     for(let s=0;s<3;s++)out[4*q+s]=Math.min(255,max(0,w*a[s+3]+u*b[s+3]+v*c[s+3]))
     out[4*q+3]=255
   }
 }
 const rings=[184,84,132][k],steps=12,around=144
 let prev
 for(let i=0;i<=rings*steps;i++){
   let t=i*tau/(rings*steps),p=path(t),T=norm(sub(path(t+.0001),path(t-.0001)))
   const B=norm(cross(T,[0,0,1])),N=cross(B,T)
   let wave=t*rings
   const ripple=.5-.5*cos(wave)
   const r=radius*(1-(k===1?.08:.036)*pow(ripple,2))
   const occ=[]
   if(i%steps===0||!prev){
     for(let j=0;j<=around;j++){
       const a=j*tau/around,n=N.map((s,l)=>s*cos(a)+B[l]*sin(a))
       const pos=p.map((s,l)=>s+radius*n[l])
       let cover=0
       for(const q of track){
         const d=sub(q,pos),dist=hypot(...d)
         cover+=max(0,dot(n,d)/dist+.24)*exp(-1.35*max(dist-radius,0))
       }
       occ.push(Math.max(.12,exp(-cover*.167)))
     }
   }
   const row=[]
   for(let j=0;j<=around;j++){
     const a=j*tau/around,V=N.map((s,l)=>s*cos(a)+B[l]*sin(a))
     const h=(k===1?.92:.56)*sin(wave)*ripple
     let [x,y,z]=norm(V.map((s,l)=>s+h*T[l]))
     const pos=p.map((s,l)=>s+r*V[l])
     const ao=occ[j]??prev[j][6]
     const l=max(0,-.48*x-.78*y+.42*z)
     const big=pow(max(0,-.34*x-.56*y+.757*z),12)
     const rim=pow(1-abs(z),3)
     const strip=exp(-pow((2*y*z+.46+.43*x)*7,2))*max(0,z)
     const edge=pow(max(0,.84*x-.06*y+.53*z),8)
     const soft=.22+.52*l+.17*z+.13*x+.08*pos[2]
     const f=(1-.44*ripple**3)*ao
     const gloss=160*big+114*strip+180*edge+145*rim
     const base=k===0?[9+32*soft,18+74*soft,65+187*soft]:k===1?[75+173*soft,25+74*soft,2+20*soft]:[25+132*soft,29+132*soft,36+131*soft]
     const colors=base.map((v,l)=>f*(v+gloss*[.97,1,1.03][l])+[0,1,3][l])
     row.push([(pos[0]-mx)*sc+W/2,(pos[1]-my)*sc+W/2,pos[2],...colors,ao])
     if(i&&j){tri(prev[j-1],prev[j],row[j]);tri(prev[j-1],row[j-1],row[j])}
   }
   prev=row
 }
 const image=sharp(out,{raw:{width:W,height:W,channels:4}}).resize(k?720:1100).webp({quality:92,alphaQuality:95})
 const b=await image.toBuffer()
 await sharp(b).resize(540).flatten({background:k===2?'#222':'#fafafa'}).png().toFile('.test-output/sculpture'+k+'.png')
 return 'data:image/webp;base64,'+b.toString('base64')
}
const art=[]
for(let k=0;k<3;k++)art.push(await render(k))
writeFileSync('assets/art.js','window.ATLAS_ART='+JSON.stringify(art)+';\n')
