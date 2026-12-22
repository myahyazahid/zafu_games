import en from './en.json'
export const route={
 "village": [
  {
   "code": "CS01"
  },
  {
   "code": "door",
   "x": 0,
   "z": 46,
   "key": "F"
  },
  {
   "code": "CS02"
  },
  {
   "code": "key",
   "x": -4,
   "z": 40,
   "key": "F"
  },
  {
   "code": "cart",
   "x": 0,
   "z": 33,
   "key": "J"
  },
  {
   "code": "gate",
   "x": 0,
   "z": 24,
   "key": "F"
  }
 ],
 "forest": [
  {
   "code": "tracks",
   "x": 0,
   "z": 16,
   "key": "F"
  },
  {
   "code": "CS03"
  },
  {
   "code": "wolf",
   "x": -34,
   "z": 16,
   "key": "Fight"
  },
  {
   "code": "pendant",
   "x": -50,
   "z": 8,
   "key": "F"
  },
  {
   "code": "CS04"
  }
 ],
 "ruins": [
  {
   "code": "doorway",
   "x": -46,
   "z": 11,
   "key": "F"
  },
  {
   "code": "cage",
   "x": -44,
   "z": 14,
   "key": "F"
  },
  {
   "code": "moon",
   "x": -47,
   "z": 16,
   "key": "F"
  },
  {
   "code": "claw",
   "x": -50,
   "z": 13,
   "key": "F"
  },
  {
   "code": "eye",
   "x": -50,
   "z": 8,
   "key": "F"
  },
  {
   "code": "CS05"
  },
  {
   "code": "leap",
   "x": -32,
   "z": -13,
   "key": "Space"
  }
 ],
 "prison": [
  {
   "code": "gap",
   "x": -21,
   "z": -13,
   "key": "Wolf"
  },
  {
   "code": "cell",
   "x": -16,
   "z": -12,
   "key": "F"
  },
  {
   "code": "CS06"
  },
  {
   "code": "gift",
   "x": -12,
   "z": -9,
   "key": "F"
  },
  {
   "code": "CS07"
  },
  {
   "code": "bind",
   "x": -7,
   "z": -9,
   "key": "Q"
  },
  {
   "code": "rope",
   "x": 0,
   "z": -9,
   "key": "J"
  }
 ],
 "mirror": [
  {
   "code": "CS08"
  },
  {
   "code": "scent",
   "x": 0,
   "z": -16,
   "key": "Wolf"
  },
  {
   "code": "glass",
   "x": -2,
   "z": -19,
   "key": "F"
  },
  {
   "code": "tower",
   "x": 2,
   "z": -22,
   "key": "F"
  },
  {
   "code": "CS09"
  },
  {
   "code": "captain",
   "x": 0,
   "z": -24,
   "key": "Q"
  },
  {
   "code": "hilt",
   "x": 0,
   "z": -24,
   "key": "Lance"
  }
 ],
 "guardian": [
  {
   "code": "CS10"
  },
  {
   "code": "first",
   "x": -7,
   "z": -39,
   "key": "Q"
  },
  {
   "code": "crystal1",
   "x": -7,
   "z": -39,
   "key": "Lance"
  },
  {
   "code": "wave",
   "x": 0,
   "z": -42,
   "key": "Dash"
  },
  {
   "code": "second",
   "x": 7,
   "z": -39,
   "key": "Q"
  },
  {
   "code": "crystal2",
   "x": 7,
   "z": -39,
   "key": "Lance"
  },
  {
   "code": "CS11"
  },
  {
   "code": "answer",
   "x": 7,
   "z": -39,
   "key": "Hold"
  },
  {
   "code": "ring",
   "x": 0,
   "z": -49,
   "key": "Lance"
  }
 ],
 "escape": [
  {
   "code": "CS12"
  },
  {
   "code": "arch",
   "x": 0,
   "z": 21,
   "key": "F"
  },
  {
   "code": "rescue",
   "x": 0,
   "z": 33,
   "key": "F"
  },
  {
   "code": "ridge",
   "x": 0,
   "z": 51,
   "key": "F"
  },
  {
   "code": "CS13"
  },
  {
   "code": "CS14"
  }
 ],
 "complete": []
}
export const order=Object.keys(route)
export const index=id=>order.indexOf(id)
export const current=s=>route[s.id][s.step]
export const sceneOf=s=>current(s)?.code.startsWith('CS')?current(s).code:null
const all=Object.values(route).flat()
const starts={village:[0,53,0],forest:[0,24,0],ruins:[-50,8,Math.PI],prison:[-24,-13,Math.PI/2],
 mirror:[0,-9,0],guardian:[0,-27,0],escape:[0,16,Math.PI],complete:[0,51,0]}
export function anchor(s){
 const p=route[s.id].slice(0,s.step).reverse().find(p=>p.key)
 if(current(s)?.code==='wolf')return [-34,16,-Math.PI/2]
 if(!p)return starts[s.id]
 if(p.code==='wolf')return [-50,8,Math.PI]
 if(s.id==='ruins'&&s.flags.includes('CS05'))return [-37,-13,Math.PI/2]
 const next=current(s)
 return [p.x,p.z,next?.key?Math.atan2(next.x-p.x,p.z-next.z):starts[s.id][2]]
}
// A save is a canonical prefix of the ordered actions. No independent ability bits.
export function checkpoint(id='village',step=0){
 const n=all.indexOf(route[id][step])
 const flags=all.slice(0,n<0?all.length:n).map(p=>p.code)
 const has=k=>flags.includes(k)
 const s={version:3,id,step,flags,seen:flags.filter(k=>k.startsWith('CS')),
  pendant:has('gift')?'lyra':has('pendant')?'zafu':'wolf',
  ally:has('ridge')?'ridge':has('rescue')?'safe':has('arch')?'arch':has('ring')?'escape':has('hilt')?'altar':has('rope')?'hall':has('bind')?'winch':has('cell')?'cell':null,
  completed:has('ridge')}
 s.anchor=anchor(s)
 return s
}
export function decode(raw){
 const d=JSON.parse(raw)
 if(d?.version===3&&index(d.id)>=0&&Number.isInteger(d.step)&&d.step>=0&&d.step<(route[d.id].length||1)){
  const expected=checkpoint(d.id,d.step)
  if(d.id==='guardian'&&d.step>=2&&d.wrist!==undefined){
   if(![-1,1].includes(d.wrist))throw Error('Invalid wrist')
   expected.wrist=d.wrist
  }
  if(Object.keys(expected).every(k=>JSON.stringify(d[k])===JSON.stringify(expected[k])))return expected
 }
 throw Error('Invalid checkpoint')
}
export function advance(s,code){
 if(!current(s)||current(s).code!==code)return false
 Object.assign(s,s.step+1<route[s.id].length?checkpoint(s.id,s.step+1):checkpoint(order[index(s.id)+1]))
 if(s.id!=='guardian')delete s.wrist
 return true
}
export const notes=s=>s.flags.map(k=>en.events[k+'Note']).filter(Boolean)
// Anonymous playtest log. A bounded history also works when storage is unavailable.
export function journal(){
 let rows=[],start=0,attempt=0,id,paused,active=0,scene=0,idle=0
 const now=()=>Math.round(performance.now())
 function log(event,detail=''){
  rows.push({id,event,detail,ms:now()-start,active,scene,idle})
  if(rows.length>400)rows.shift()
  try{localStorage.setItem('zafu.playtest.v3',JSON.stringify(rows))}catch{}
 }
 return {
  enter(next,fresh=false){
   if(fresh){rows=[];start=now();active=scene=idle=0}
   else if(id)log('exit')
   id=next;paused=null;attempt=active;log('enter')
  },
  tick(dt,watching){if(watching)scene+=dt;else{active+=dt;idle+=dt}},
  progress(){idle=0;attempt=active;log('progress')},
  failed(){log('failed',active-attempt);attempt=active},
  pause(){paused=now();log('pause')},
  resume(){if(paused!=null)log('resume',now()-paused);paused=null},
  get hint(){return idle>=30?2:idle>=15?1:0},
  log
 }
}
