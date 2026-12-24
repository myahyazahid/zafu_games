import lines from './film-lines.json'

// Lengths and cue sheet of the five films, in seconds of the film clock.
const line=(at,id,more={})=>({at,line:id,until:at+Math.max(1.6,(more.to??lines[id].seconds)-(more.from??0)+.75),...more})
const note=(at,until,text)=>({at,until,note:'['+text+']'})
const sound=(at,name,heavy=false)=>({at,sound:name,heavy})
export const films={
 CS01:{length:110,cues:[
  note(.3,.85,'Rain. Shutters close.'),
  line(1,'V09-P01-1'),
  line(5,'V09-P01-2'),
  sound(10.9,'creak'),
  line(12,'V09-P02-1'),
  sound(15.2,'glass'),
  line(17.6,'V09-P02-2'),
  note(20.1,21.9,'Earlier that day'),sound(20.4,'knock'),sound(22.7,'creak'),
  line(24,'V09-P03-1'),
  line(27.1,'V09-P03-2'),
  sound(32.8,'paper'),
  line(34.8,'V09-P04-1'),
  sound(36.35,'snap'),sound(36.75,'cup'),
  note(38.1,39.6,'Rain. Boots on wet stone.'),
  sound(42,'cup'),
  line(44.4,'V09-P05-1'),sound(45.4,'paper'),
  sound(48.6,'paper'),
  line(51.7,'V09-P06-1'),
  sound(57.3,'paper'),line(58.5,'V09-P06-2'),
  ...Array.from({length:40},(_,i)=>sound(+(65.3+i*.43).toFixed(2),'gallop')),
  ...Array.from({length:9},(_,i)=>sound(+(82.6+i*.8).toFixed(2),'hoof')),
  sound(90.6,'hoof'),sound(91.7,'hoof'),sound(92.8,'hoof'),
  line(96.8,'V09-P08-1'),
  sound(100.6,'ring')
 ]},
 CS02:{length:45,cues:[
  ...[1,4,7,10,16,22,26,30,33,38,41,43].map((t,i)=>line(t,'V09-P28-'+(i+1))),
  note(35.6,37.6,'Cloth pulls tight.'),sound(37.2,'guard')
 ]},
 CS03:{length:45,cues:[
  note(1.4,4.2,'A clasp opens. The mask comes away.'),sound(2.15,'guard'),
  sound(6.3,'breath'),
  line(8.3,'V05-P14-1',{to:1.25,text:'I opened the cage.'}),sound(8.5,'slam'),
  line(12.2,'V05-P14-1',{from:1.25,text:'You tore through the village.'}),
  sound(13.9,'slam',true),
  line(19.4,'V05-P14-2'),
  line(24.2,'V05-P15-1'),
  line(28.4,'V05-P15-2'),
  note(32.2,35.4,'A low ring. The mark crosses over.'),sound(32.2,'ring'),
  sound(38,'bind'),
  note(40.9,43.6,'Steel is drawn. The mirror cracks.'),sound(40.2,'guard'),sound(41,'parry')
 ]},
 CS04:{length:20,cues:[
  note(1.8,5,'A thread pulls tight.'),sound(2.4,'ring'),
  note(6.4,9.4,'Stone grinds against stone.'),sound(6.4,'slam'),sound(9.3,'slam'),sound(12.3,'slam',true),
  line(14.2,'V05-P17-1')
 ]},
 CS05:{length:40,cues:[
  note(17.6,20.2,'Two short whistles'),
  line(22.8,'V05-P23-1'),
  line(26.8,'V05-P23-2'),
  note(34.9,36,'A quiet growl'),sound(35.2,'breath')
 ]}
}
