import assert from 'node:assert/strict'
import {events,anchor,clear,validate,saves,start,bends,inside,advance,pending,guide} from './journey-map.mjs'
for(const [progress,[,area]] of events.entries()){
 for(let i=0;i<=area;i++){
  const state={version:1,progress,area:i}
  const {x,s}=anchor(validate(state))
  assert.ok(clear(x,s))
 }
}
for(const v of [null,{},[],{...start(),area:3},{...start(),progress:14},{...start(),x:5},{...start(),version:3}]){
 assert.equal(validate(v),null)
}
const denied=saves({getItem(){return null},setItem(){throw Error('full')}})
denied.write(start())
assert.ok(denied.session)
assert.deepEqual(denied.current,start())
for(const [i,x] of bends.entries()){
 // Every straight line between the rooms must pass through the two central necks
 // and the offset midsection. No line through both necks can reach the latter.
 for(let a=-2.5;a<=2.5;a+=.125)for(let b=-2.5;b<=2.5;b+=.125){
  assert.ok(!inside((a+b)/2,i*75+37.5))
 }
 const v={version:1,progress:[0,2,3,5,8,10][i],area:i}
 for(const lane of [-11,0,11])for(let z=-14;z<=14;z+=.25)assert.ok(clear(lane,i*75+z))
 let px=0,s=i*75
 for(let j=0;j<1100&&s<(i+1)*75-16;j++){
  const [tx,ts]=guide(v,px,s)
  const angle=Math.atan2(tx-px,ts-s)
  px+=Math.sin(angle)*.13;s+=Math.cos(angle)*.13
  assert.ok(clear(px,s))
  if(s>i*75+38.5&&v.area===i){v.area++;v.progress++}
 }
 assert.ok(s>=(i+1)*75-16)
}
for(const [area,progress] of [[3,4],[6,11]]){
 const state={area,progress,version:1}
 assert.ok(pending(state))
 assert.ok(!advance(state,area*75+8))
 assert.ok(advance(state,area*75,true))
 assert.ok(!pending(state))
}
console.log('Checkpoint schema, guide, sightlines, three lanes and action gates passed')
