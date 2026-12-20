// Each step lists the currently valid landmarks. The plains use a two-bit mask.
const point=(x,z,label,key='F')=>({x,z,label,key})
export const memory=point(5,43,'Dengarkan kenangan')
export const chapters={
 village:['Desa Sunyi',[0,53,0],[
  [point(0,46,'Ambil benih di sumur')],[point(-4,39,'Hidupkan kincir')]]],
 plains:['Emerald Plains',[0,35,0],[
  [point(-6,29,'Bebaskan mata air kebun'),point(6,22,'Bebaskan mata air batu')]]],
 ruins:['Ancient Ruins',[0,5,0],[
  [point(0,-12,'Baca relief')],[point(-3,-6,'Selaraskan batu daun')],
  [point(0,0,'Selaraskan batu telapak')],[point(3,6,'Selaraskan batu pohon')]]],
 forest:['Whispering Forest',[-34,16,-Math.PI/2],[
  [point(-34,16,'Ikuti daun ke barat','WASD')]]],
 altar:['Jembatan Akar',[-37,-13,Math.PI/2],[
  [point(-32,-13,'Lompat dari jejak cakar','Spasi')],
  [point(-21,-13,'Tumbuhkan teras sulur')]]],
 sanctuary:['Forgotten Sanctuary',[0,-17,0],[
  [point(-2,-18,'Putar cermin barat')],[point(2,-21,'Putar cermin timur')],
  [point(0,-24,'Bebaskan Penjaga Ambang')]]],
 arena:['Ancient Guardian',[0,-27,0],[
  [point(-7,-39,'Bebaskan tangan kiri')],[point(7,-39,'Bebaskan tangan kanan')],
  [point(0,-49,'Sentuh pipi Guardian')]]],
 rebirth:['World Rebirth',[0,49,0],[[point(-3,46,'Tanam benih di sumur')]]],
 complete:['Aetheria',[0,49,0],[]]
}
export const order=Object.keys(chapters)
export const index=id=>order.indexOf(id)
export function checkpoint(id='village',step=0,remembered=false){
 return {version:2,id,step,remembered}
}
export function decode(raw,legacy){
 const d=JSON.parse(raw)
 if(legacy&&d?.version===1&&['gate','altar','arena'].includes(d.id))
  return d.id==='gate'?checkpoint('ruins',1):checkpoint(d.id)
 if(!legacy&&d?.version===2&&index(d.id)>=0&&typeof d.remembered==='boolean'&&
   Number.isInteger(d.step)&&d.step>=0&&d.step<(d.id==='plains'?3:chapters[d.id][2].length||1))
  return checkpoint(d.id,d.step,d.remembered)
 throw Error('Invalid story checkpoint')
}
export function targets({id,step}){
 const rows=chapters[id][2]
 return id==='plains'?rows[0].filter((_,i)=>!(step&(1<<i))):rows[step]||[]
}
export function advance(state,target){
 if(!targets(state).includes(target))return false
 const {id}=state,rows=chapters[id][2]
 const step=id==='plains'?state.step|(1<<rows[0].indexOf(target)):state.step+1
 if(step===(id==='plains'?3:rows.length)){
  state.id=order[index(id)+1]
  state.step=0
 }else state.step=step
 return true
}

// Anonymous playtest log. A bounded history also works when storage is unavailable.
export function journal(){
 let rows=[],start=0,attempt=0,id,paused,active=0,scene=0,idle=0
 const now=()=>Math.round(performance.now())
 function log(event,detail=''){
  rows.push({id,event,detail,ms:now()-start,active,scene,idle})
  if(rows.length>400)rows.shift()
  try{localStorage.setItem('zafu.playtest.v2',JSON.stringify(rows))}catch{}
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
