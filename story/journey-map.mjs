export const names=['The Silent Village','The Cursed Hunt','The Forbidden Ruins','The Prisoner','The Betrayal','The Hollow Guardian','The Final Escape']
export const routes=['Mountain Pass','Misty Canyon','Temple Stairway','Ancient Corridor','Eclipse Gate','The Falling Span']
export const bends=[20,-15,20,-20,15,-20]
export const key='zafu.journey.5c.v1'
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const height=s=>bends.reduce((y,_,i)=>y+clamp((s-75*i-25)/25)*[5,-3,6,0,2,-4][i],0)
export const cells=new Map()
function tile(x,s,id){cells.set(x+','+s,{x,s,id})}
for(let i=0;i<7;i++){
 const c=i*75
 for(let x=-15;x<=15;x+=5)for(let s=-15;s<=15;s+=5)tile(x,c+s,i)
 if(i===6)break
 const b=bends[i]
 for(let x=0;Math.abs(x)<=Math.abs(b);x+=Math.sign(b)*5){
  tile(x,c+25,i+.5)
  tile(x,c+50,i+.5)
 }
 for(let s=30;s<50;s+=5)tile(b,c+s,i+.5)
 tile(0,c+20,i+.5)
 tile(0,c+55,i+.5)
}
export function inside(x,s){return cells.has(Math.round(x/5)*5+','+Math.round(s/5)*5)}
export function clear(x,s){
 const i=Math.round(s/75),z=s-i*75
 if(!inside(x-.35,s-.35)||!inside(x+.35,s-.35)||!inside(x-.35,s+.35)||!inside(x+.35,s+.35))return false
 if(Math.abs(z)<17.5&&((Math.abs(Math.abs(x)-7)<2.1&&Math.abs(Math.abs(z)-7)<2.1)||Math.abs(x)>13.5))return false
 return true
}
// The flags form an ordered prefix. Never deserialize coordinates or transient combat state.
export const events=[
 ['village',0,-13],['forest',1,-14],['companion',1,9],['ruins',2,-14],
 ['prison',3,-14],['released',3,1],['mirrorHall',4,-14],['firstReveal',4,0],
 ['secondReveal',4,10],['bossEntry',5,-14],['ritualBroken',5,10],
 ['escapeArch',6,-14],['rescued',6,1],['ridge',6,14]]
export const flag=(state,name)=>events.findIndex(e=>e[0]===name)<=state.progress&&events.some(e=>e[0]===name)
export const start=()=>({version:1,progress:0,area:0})
export function anchor(state){
 const [,area,z]=events[state.progress]
 return {x:0,s:75*state.area+(area===state.area?z:13)}
}
export function validate(v){
 if(!v||Object.keys(v).sort().join()!=='area,progress,version'||v.version!==1||
 !Number.isInteger(v.progress)||!Number.isInteger(v.area)||v.area<0||!events[v.progress]||v.area>events[v.progress][1])return null
 return v
}
export function saves(storage){
 let session=false,current=null,broken=false
 try{
  const raw=storage.getItem(key)
  if(raw!==null){try{current=validate(JSON.parse(raw))}catch{}broken=!current}
 }catch{session=true}
 return {get current(){return current&&{...current}},get broken(){return broken},get session(){return session},
 write(v){
  if(!validate(v))throw Error('Invalid checkpoint')
  current={...v};broken=false
  if(!session)try{storage.setItem(key,JSON.stringify(v))}catch{session=true}
 }}
}
export function pending(v){return v.area===3&&!flag(v,'released')||v.area===6&&!flag(v,'rescued')}
export function advance(v,s,contact=false){
 const next=events[v.progress+1]
 if(!next||next[1]!==v.area)return false
 if(pending(v)?!contact:s<75*v.area+next[2])return false
 v.progress++
 return true
}
export function guide(v,x,s){
 const i=v.area,c=i*75
 if(pending(v)&&s>=c-17)return [0,c-.85]
 if(i===6&&s>=c-17)return [0,c+15]
 if(s<c-19){
  const b=bends[i-1]
  if(s<c-26)return [b,c-25]
  if(Math.abs(x)>1)return [0,c-25]
 }
 const b=bends[i]
 if(s<c+24)return [0,c+25]
 if(s<c+27&&Math.abs(x-b)>1)return [b,c+25]
 return [b,c+50]
}
