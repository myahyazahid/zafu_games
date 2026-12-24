// Render once per context. A short air stroke crests just before contact.
// Both contact and air share the crystal's partials, but only a hit gets weight.
export function spiritBlade(ctx){
 const hz=32000
 let seed=2309
 const random=()=>2*(seed=seed*16807%2147483647)/2147483647-1
 function render(index,impact){
  const contact=[.102,.11,.16,.13,.19,.12,.13][index]
  const heavy=index===4||index===6
  const pitch=[1,1.12,.94,1.18,.81,1.32,.89][index]
  const width=[.34,.43,.52,.32,.61,.28,.46][index]
  const crest=[.77,.86,.69,.88,.81,.77,.75][index]
  const length=Math.ceil(hz*(impact?(heavy?.65:.38):contact+(heavy?.41:.23)))
  const buffer=ctx.createBuffer(1,length,hz),pcm=buffer.getChannelData(0)
  const tau=Math.PI*2,exp=Math.exp,sin=Math.sin
  let lo=0,hi=0,body=0,beam=0,phase=0,bass=0
  for(let n=0;n<length;n++){
   const t=n/hz,u=t/contact
   const air=random(),peak=exp(-(((u-crest)/width)**2))
   lo+=.095*(air-lo);hi+=.74*(air-hi)
   const sweep=(190+peak*[960,1450,570,1750,550,1790,650][index])*pitch
   // Resonant band of moving air, with a shorter high-frequency edge.
   const k=2*sin(Math.PI*sweep/hz)
   body+=k*beam;beam+=k*(air-body-.45*beam)
   const onset=Math.min(1,t/.003),fade=Math.min(1,(length-n)/640)
   let v
   if(impact){
    bass+=tau*(heavy?72:97)*(1+2.45*exp(-t*53))/hz
    const thump=(sin(bass)+.36*sin(2*bass)+.18*sin(3.1*bass))*exp(-t*(heavy?14:22))
    const crack=(.35*hi+.56*lo)*exp(-t*55)
    const ring=t*tau*875*pitch+.8*(1-exp(-t*95))
    const chime=(sin(ring)+.45*sin(1.507*ring)+.31*sin(2.718*ring))*exp(-t*(heavy?8:13))
    v=.52*thump+crack+.174*chime
   }else{
    phase+=tau*pitch*(412+536*peak+125*exp(-u*3))/hz
    const airShape=u<crest?peak:exp(-(u-crest)*.93/width)
    const edge=(.29*body+.13*(hi-lo)+.45*lo)*airShape
    const singing=(sin(phase)+.36*sin(phase*2.014)+.3*sin(phase*1.5))*airShape
    const shimmer=sin(tau*t*1468*pitch+1.2*sin(24*t))*Math.min(1,u)*exp(-Math.max(0,t-contact)*14)
    v=.054*shimmer+edge+.092*singing+.33*lo*peak
   }
   pcm[n]=onset*fade*Math.tanh(v*1.48)
  }
  return buffer
 }
 return Array.from({length:7},(_,i)=>[render(i,false),render(i,true)])
}
