import {trails,floor,basin,camp,river,stream} from './forest-route.mjs'
import {ends,starts,local,length} from './threshold-route.mjs'
// The shape of the land around the trails. No renderer, so tests can read it too.
const {min,max,abs,hypot,sin,cos}=Math
const ease=(x,a,b)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// The ground drops away below the rooms of both passages. They bring their own floor.
export const under=(x,z)=>[starts[0],ends[1]].some(q=>{const {u,v}=local(q,x,z);return abs(u)<q.wide+.4&&v>.55&&v<length-.55})?1.7:0
// How far a place is from open ground, without counting the bridge as ground.
const dry=Object.entries(trails).filter(([k])=>k!=='bridge').flatMap(([,v])=>v)
export function shape(x,z){
 let d=min(hypot(x-basin.x,z-basin.z)-basin.r,(hypot((x-camp.x)/camp.rx,(z-camp.z)/camp.rz)-1)*camp.rz),y=0
 for(const p of dry)if(abs(p.z-z)<30){const k=hypot(x-p.x,z-p.z)-p.w;if(k<d){d=k;y=p.y}}
 return {d,y}
}
export const water=(x,z)=>abs(z-stream(x))
export function height(x,z,q=shape(x,z)){
 const {d,y}=q
 let h=d<=0?floor(x,z):y*(1-ease(d,2,9))
 if(d>0)h+=min(4.2,.16*d**1.42)*(.75+.35*sin(x*.31+z*.17)*cos(z*.23-x*.11))+.12*sin(x*1.7)*sin(z*1.3)*ease(d,0,2)
 const w=water(x,z),bank=1-ease(w,river.w-1.2,river.w+2.6)
 return h+(river.y-.9-h)*bank-under(x,z)
}
