// One campaign slot. Earlier saves (v1-v3, 5C and the zafu.chapter.v5.* reviews) use other
// keys and are never read or written here.
// Companion, pendant, Lyra and the reveals follow from chapter + checkpoint, because each
// route rebuilds them on entry. Storing them again would let the two disagree.
export const key='zafu.campaign.v5.1'
export const chapters=[
 {id:'village',name:'The Silent Village',stops:['Village Road','Bell Gate','Bakery Yard']},
 {id:'forest',name:'The Cursed Hunt',stops:['Split Cedar','Moon Basin']},
 {id:'ruins',name:'The Forbidden Ruins',stops:['Sun Court','Broken Span']},
 {id:'prison',name:'The Prisoner',stops:['Cell Block','Axe Hall','Lyra','Ancient Corridor']},
 {id:'mirror',name:'The Betrayal',stops:['Mirror Hall','Captain','Eclipse Gate']},
 {id:'guardian',name:'The Hollow Guardian',stops:['Guardian','Eclipse','Broken Altar']},
 {id:'escape',name:'The Final Escape',stops:['Broken Altar','First Arch','Ember Gallery','Storm Arch','Skybridge','Last Arch','Together']}
]
const last=chapters.length-1
export const fresh=()=>({version:1,chapter:0,checkpoint:'',completed:false})
export function validate(v){
 if(!v||typeof v!=='object'||Object.keys(v).sort().join()!=='chapter,checkpoint,completed,version')return null
 if(v.version!==1||!Number.isInteger(v.chapter)||!chapters[v.chapter]||typeof v.completed!=='boolean')return null
 if(v.checkpoint!==''&&!chapters[v.chapter].stops.includes(v.checkpoint))return null
 if(v.completed&&v.chapter!==last)return null
 return {...v}
}
export function campaignSave(storage){
 let current=null,broken=false,session=false
 try{
  const raw=storage.getItem(key)
  if(raw!==null){try{current=validate(JSON.parse(raw))}catch{}broken=!current}
 }catch{session=true}
 function write(v){
  if(!validate(v))throw Error('Invalid campaign save')
  current={...v};broken=false
  // Keep playing in memory. The throw lets the chapter show "Session only".
  try{storage.setItem(key,JSON.stringify(v))}catch(e){session=true;throw e}
 }
 return {
  get current(){return current&&{...current}},get broken(){return broken},get session(){return session},
  reset(){try{write(fresh())}catch{}},
  // The same two calls the standalone chapters make on localStorage.
  slot:i=>({
   getItem(){
    if(session&&!current)throw Error('Storage unavailable')
    if(current?.chapter!==i)return null
    return current.completed?'complete':current.checkpoint||null
   },
   setItem(_,value){
    // A late write from a chapter that was already left must not move progress back.
    if(!current||current.chapter!==i||current.completed)return
    if(value!=='complete')write({...current,checkpoint:value})
    else if(i===last)write({...current,checkpoint:'Together',completed:true})
    else write({...fresh(),chapter:i+1})
   }
  })
 }
}
