import lines from './film-lines.json'

// Lengths and cue sheet of the five films, in seconds of the film clock.
const line=(at,id,more={})=>({at,line:id,until:at+Math.max(1.6,(more.to??lines[id].seconds)-(more.from??0)+.75),...more})
const note=(at,until,text)=>({at,until,note:'['+text+']'})
const sound=(at,name,heavy=false)=>({at,sound:name,heavy})
export const films={
 CS01:{length:60,cues:[
  note(.8,3.6,'Wheels creak. A bell far below.'),
  note(12.8,15.2,'Two short whistles'),sound(13,'whistle'),
  sound(16.3,'whistle'),
  line(18.6,'V05-P01-1'),
  line(26.2,'V05-P01-2'),
  sound(29.9,'ring'),
  note(33.3,35.6,'A cup drops.'),sound(33.7,'cup'),
  note(36.6,39.6,'Something breathes in the dark.'),sound(36.6,'breath'),
  sound(40.7,'slam',true),
  note(42.2,45.4,'Fire. The bell breaks off mid-note.'),sound(42.2,'bell'),
  line(52,'V05-P01-3'),
  note(55.6,58,'No answer'),sound(54.6,'whistle')
 ]},
 CS02:{length:25,cues:[
  line(.9,'V05-P12-1'),
  line(3,'V05-P12-2'),
  line(5.6,'V05-P12-3'),
  note(9.2,12,'The crescent changes hands.'),sound(12.3,'bind'),
  sound(16,'guard'),
  line(20.9,'V05-P12-4')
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
