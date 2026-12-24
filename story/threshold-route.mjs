// The six passages between chapters. Each one exists twice, in the place that ends and in the
// place that begins, with the same shape. x, y, z is the middle of the far opening and yaw is
// the camera yaw that looks along the walk. Inside, u is sideways and v is the distance left.
const {PI,sin,cos,abs,min,max}=Math
export const length=13   // the near opening is at v = length
export const wall=2.8    // half of the clear width
export const swap=6      // the old place hands over here, and the new one starts here
const half=2.65
export const ends=[
 {x:0,y:5,z:-41,yaw:0},
 {x:0,y:0,z:-96,yaw:0},
 {x:22,y:-12,z:3.7,yaw:PI},
 {x:-58,y:-3,z:21.8,yaw:-PI/2},
 {x:26.5,y:0,z:-17,yaw:PI/2},
 {x:0,y:0,z:-41.5,yaw:0}
]
export const starts=[
 {x:0,y:0,z:118,yaw:0},
 {x:0,y:0,z:114,yaw:0},
 {x:-4,y:12,z:41,yaw:0},
 {x:0,y:0,z:73.5,yaw:0},
 {x:0,y:0,z:13.6,yaw:0},
 {x:3.9*sin(416*.038),y:0,z:514,yaw:0}
]
// Half of the room between both doorways of each passage. See passage-rooms.js.
export const wide=[6.4,6.2,3.95,4.7,8.8,8.8]
for(const list of [ends,starts])list.forEach((q,i)=>{q.wide=wide[i]})
export const local=(q,x,z)=>({u:(x-q.x)*cos(q.yaw)+(z-q.z)*sin(q.yaw),v:(z-q.z)*cos(q.yaw)-(x-q.x)*sin(q.yaw)})
export const world=(q,u,v)=>({x:q.x+u*cos(q.yaw)-v*sin(q.yaw),z:q.z+u*sin(q.yaw)+v*cos(q.yaw)})
// Both walkable parts reach a little into the open map, so no gap is left at the mouth.
export function leaving(i,x,z,r=0){
 const {u,v}=local(ends[i],x,z)
 return abs(u)<half-r&&v>2.6+r&&v<length+1.6
}
export function arriving(i,x,z,r=0){
 const {u,v}=local(starts[i],x,z)
 return abs(u)<half-r&&v> -1.6&&v<length-1-r
}
export function passed(i,p){
 const {u,v}=local(ends[i],p.x,p.z)
 return abs(u)<half&&v<=swap&&!p.y&&!p.evade
}
export const target=i=>world(ends[i],0,0)
export const spawn=i=>world(starts[i],0,swap)
// True inside the stone of a passage. Scattered scenery uses it to stay out.
export function hollow(q,x,z,margin=.5){
 const {u,v}=local(q,x,z)
 return abs(u)<max(wall+margin,q.wide+min(margin,1))&&v> -.2&&v<length+.2
}
// The same step, the same look, the same wounds, one place further.
export function carry(i,{x,z,yaw,pitch,face,wolf,lyra,hp}){
 const a=ends[i],b=starts[i],turn=b.yaw-a.yaw
 const move=(o,near,far)=>{const {u,v}=local(a,o.x,o.z);return world(b,max(-2.2,min(2.2,u)),max(near,min(far,v)))}
 return {...move({x,z},4,8),yaw:yaw+turn,pitch,hp,face:face-turn,wolf:wolf&&move(wolf,2,11),lyra:lyra&&move(lyra,2,11)}
}
// Keep a body that leaves the walkable part of a passage sliding along its wall.
export function slide(open,a,ox,oz){
 if(open(ox,a.z))a.x=ox
 else if(open(a.x,oz))a.z=oz
 else{a.x=ox;a.z=oz}
}
