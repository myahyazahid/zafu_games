// One route for the Mountain Pass. Rock, floor, player and camera all measure from it, so
// what looks solid is solid. x is east, s runs from the village (z = 37.5 - s).
import {leaving} from './threshold-route.mjs'
export const half=2.8      // how far Zafu's center may leave the middle of the trail
export const face=3.4      // where rock may begin. The gap holds shoulders and a roll.
const gate=2.12,mouth=17.5
export const legs=[[0,25,20,25],[20,25,20,50],[0,50,20,50],[0,50,0,64]]
export function offset(x,s){
 let best=Infinity
 for(const [x0,s0,x1,s1] of legs)best=Math.min(best,Math.max(x0-x,x-x1,s0-s,s-s1))
 return best
}
export function open(x,s){
 return offset(x,s)<=half||leaving(0,x,37.5-s)||s>=mouth&&s<=25&&Math.abs(x)<=gate
}
// Points along both sides at one distance from the middle. Each has its outward normal.
export function edge(distance,step){
 const points=[]
 for(const [x0,s0,x1,s1] of legs){
  const a=x0-distance,b=x1+distance,c=s0-distance,d=s1+distance
  const nx=Math.ceil((b-a)/step),ns=Math.ceil((d-c)/step)
  for(let i=0;i<=nx;i++){const x=a+(b-a)*i/nx;points.push([x,c,0,-1],[x,d,0,1])}
  for(let i=1;i<ns;i++){const s=c+(d-c)*i/ns;points.push([a,s,-1,0],[b,s,1,0])}
 }
 return points.filter(([x,s])=>offset(x,s)>distance-.01&&s<66&&!(s<25&&Math.abs(x)<gate+distance-half))
}
