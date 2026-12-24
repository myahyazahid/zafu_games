import assert from 'node:assert/strict'
import {campaignSave,chapters,fresh,key,validate} from './campaign-save.mjs'
import {arches} from './escape-route.mjs'
const memory=(start={})=>{
 const data={...start}
 return {data,getItem:k=>k in data?data[k]:null,setItem(k,v){data[k]=String(v)}}
}
const old={'zafu.story.v3':'old','zafu.journey.5c.v1':'old','zafu.chapter.v5.village.1':'Bell Gate','zafu.preferences.v1':'old','zafu.campaign.v5.1':'old','zafu.campaign.v6.1':'old'}
assert.deepEqual(chapters[6].stops,arches.map(a=>a[0]))
{
 const disk=memory(old),db=campaignSave(disk)
 assert.equal(db.current,null)
 db.reset()
 for(const [i,c] of chapters.entries()){
  assert.equal(db.slot(i).getItem(),null)
  for(const stop of c.stops){
   db.slot(i).setItem('',stop)
   assert.equal(campaignSave(disk).slot(i).getItem(),stop)
   for(const j of chapters.keys())if(j!==i)assert.equal(db.slot(j).getItem(),null)
  }
  db.slot(i).setItem('','complete')
  if(i<6){
   assert.deepEqual(db.current,{version:1,chapter:i+1,checkpoint:'',hp:250,completed:false})
   db.slot(i).setItem('',c.stops[0])
   assert.equal(db.current.chapter,i+1)
  }
 }
 assert(campaignSave(disk).current.completed)
 db.slot(6).setItem('','Last Arch')
 assert(db.current.completed)
 for(const k in old)assert.equal(disk.data[k],old[k])
 assert.equal(Object.keys(disk.data).length,7)
}
for(const bad of ['{','null','[]','{"version":2,"chapter":0,"checkpoint":"","hp":250,"completed":false}','{"version":1,"chapter":7,"checkpoint":"","hp":250,"completed":false}','{"version":1,"chapter":1,"checkpoint":"Lyra","hp":250,"completed":false}','{"version":1,"chapter":2,"checkpoint":"","hp":250,"completed":true}','{"version":1,"chapter":0,"checkpoint":"","completed":false,"hp":0}']){
 const disk=memory({[key]:bad}),db=campaignSave(disk)
 assert(db.broken&&!db.current,bad)
 assert.equal(disk.data[key],bad)
}
{
 const db=campaignSave({getItem(){throw Error('denied')},setItem(){throw Error('denied')}})
 assert(db.session);db.reset()
 assert.throws(()=>db.slot(0).setItem('','complete'))
 assert.equal(db.current.chapter,1)
}
{
 // Wounds travel into the next chapter until its first checkpoint.
 const disk=memory(),db=campaignSave(disk)
 db.reset();db.slot(0).setItem('','complete');db.wounded(142)
 assert.equal(campaignSave(disk).current.hp,142)
 db.slot(1).setItem('',chapters[1].stops[0]);db.wounded(9)
 assert.equal(db.current.hp,142)
 db.slot(1).setItem('','complete');assert.equal(db.current.hp,250)
 db.wounded(0);assert.equal(db.current.hp,250)
}
assert(validate(fresh()))
console.log('Order, resume, late writes, damaged data, denied storage and old keys passed')
