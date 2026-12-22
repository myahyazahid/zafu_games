import * as T from 'three'
const V=T.Vector3

// Movement is resolved one axis at a time so the player slides along the edges.
// Only the spirit jump may transfer control between the two banks.
export function onRoute(x,z,crossed,open){
 if(!crossed)return (x>=-64&&x<=-34&&z>=-8&&z<=20)||
  (Math.abs(x+50)<=2&&z>=-14.9&&z<=-7)||
  (x>=-52&&x<=-30&&Math.abs(z+13)<=1.9)
 return (x>=-26&&x<=-17&&Math.abs(z+13)<=1.9)||
  (x>=-17.1&&x<=-12&&z>=-13.1&&z<=-8)||
  (Math.abs(x)<=13.5&&z>=-10.95&&z<=57.5)||
  (open&&Math.abs(x)<=2.6&&z<=-10&&z>=-30)||
  Math.hypot(x,z+42)<=15
}

export function makeBridge(scene,ground,add,branch,flush,box,ico,cyl){
 const bark=0x684044
 // Interlaced root beams with warm heartwood across the walking surface.
 function deck(x,z,dx,dz,n){
  for(let i=0;i<n;i++){
   const a=x+i*dx,b=z+i*dz
   const h=ground(a,b)
   add(box,i%3?0x996348:0xb87c50,a,h-.19,b,dx?.984:5,.38,dx?5:.984,
    dz?Math.atan((ground(a,b-.5)-ground(a,b+.5))):0,0,dx?Math.atan(ground(a+.5,b)-ground(a-.5,b)):0)
   for(const side of [-1,1]){
    const root=t=>{
     const r=side*(2.24+.13*Math.sin(t*1.7))
     return new V(x+t*dx+r*dz,ground(x+t*dx,z+t*dz)+.06+.11*Math.cos(t),z+t*dz+r*dx)
    }
    branch(root(i-.5),root(i+.5),.31,bark,1)
    // Two woody runners wrap each rail. Keep the middle clear for the jump.
    for(const phase of [0,Math.PI]){
     const twist=t=>{
      const angle=t*1.44+phase
      return root(t).add(new V(.26*dz*Math.cos(angle),.27*Math.sin(angle),.26*dx*Math.cos(angle)))
     }
     for(const t of [i-.5,i])branch(twist(t),twist(t+.5),.135,phase?0x995733:0x744328,1)
    }
    if(dx){
     const p=root(i)
     add(ico,0x678530,p.x,p.y+.18,p.z,.66,.23,.4)
     for(let k=0;k<4;k++)add(ico,k%2?0x9eb83e:0x558335,p.x+.19*k-.32,p.y+.32,p.z-side*.28,.13,.08,.33,side*.44,k*.8)
     if(i%4===2){
      const tip=p.clone().add(new V(.14,-1.55,side*.33))
      branch(p,tip,.09,0x523425,.12)
      for(let k=1;k<6;k++)add(ico,0x719e37,p.x+.1+.14*(-1)**k,p.y-.23*k,p.z+side*.28,.22,.095,.14,0,0,(-1)**k*.65)
     }
    }
    if(i%3===1){
     const p=root(i)
     add(ico,0x7bc664,p.x,p.y+.32,p.z,.43,.23,.4)
     add(ico,0xffdc77,p.x,p.y+.6,p.z,.14,.28,.14)
    }
   }
  }
 }
 deck(-50,-8.5,0,-1,3)
 deck(-52.5,-13,1,0,22)
 deck(-24.5,-13,1,0,11)
 for(const [edge,sign] of [[-31,1],[-25,-1]]){
  for(let i=0;i<14;i++){
   const z=-15.03+i*.31
   branch(new V(edge-sign*.5,6.68,z),new V(edge+sign*(.21+.18*Math.sin(i*4)),6.59-.13*Math.cos(i),z),.23,0x84502f,.12)
  }
 }
 // Ramp down to the gate approach, around the west wall.
 for(let i=0;i<6;i++){
  const z=-14.5+i
  add(box,0x998672,-15,ground(-15,z)-.21,z,5,.4,1.04)
 }
 flush()
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16,x=Math.sin(a)*15.8,z=-42+Math.cos(a)*15.8
  if(z>-28&&Math.abs(x)<4)continue
  add(box,0xb49d7e,x,9,z,3.12,.52,.95,0,a)
  if(i%4===0){
   add(cyl,0x826e68,x,11,z,.84,4,.84)
   add(cyl,0xe3bb78,x,13,z,1,.32,1)
  }
 }
 const arena=flush()
 function vines(x,z,width){
  for(let i=0;i<12;i++){
   const point=j=>new V(x+Math.sin(i)*.3,5+j*.68,z+j*.44+(i/11-.5)*width)
   branch(point(0),point(1),.35,bark)
   branch(point(1),point(3),.25,0x537544)
   const tip=point(3)
   add(ico,0x88c551,tip.x,tip.y,tip.z,.55,.23,.44,0,i,i)
  }
  return flush()
 }
 const wall=vines(-34,16,8)
 for(let i=-5;i<=5;i++){
  branch(new V(-50+i*.46,5,-8),new V(-50+i*.46+.48,7.4,-8),.32,bark)
 }
 const thorns=flush()
 // Paw prints turn east at the bend. Batch all pads into a single draw.
 function paw(x,z,s=1){
  const y=ground(x,z)+.085
  add(ico,0xffdc69,x,y,z,.16*s,.045,.19*s)
  for(let j=-1;j<=1;j++)add(ico,0xffed94,x+(.26-.05*Math.abs(j))*s,y,z+j*.16*s,.081*s,.045,.07*s)
 }
 for(let i=0;i<17;i++)paw(-49+i,-13+(i%2?.18:-.18),i===16?2.6:1)
 for(let i=0;i<5;i++)add(ico,0xffdf76,-50,ground(-50,-8-i)+.12,-8-i,.12,.08,.32)
 const prints=flush()
 const ring=new T.Mesh(new T.RingGeometry(.94,1,64),new T.MeshBasicMaterial({color:0xffea88,side:T.DoubleSide}))
 ring.rotation.x=-Math.PI/2;ring.position.set(-32,7.065,-13);scene.add(ring)
 const landing=ring.clone();landing.position.x=-24;landing.scale.setScalar(.94);scene.add(landing)
 for(let i=0;i<18;i++){
  const a=i*Math.PI/9
  add(ico,0xfff6df,-24+1.22*Math.sin(a),7.1,-13+1.22*Math.cos(a),.16,.14,.24,0,a)
 }
 const path=[[-23,-13],[-15,-13],[-15,-9], [0,-9],[0,-28]]
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],n=Math.hypot(u-x,v-z)
  for(let j=0;j<n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n
   add(ico,0xffda70,a,ground(a,b)+.15,b,.11,.08,.29,0,Math.atan2(u-x,v-z))
  }
 }
 const leaves=flush()
 return {update(restored,crossed,help,prison=false,guardian=false){
  arena.visible=!guardian
  wall.visible=restored;thorns.visible=!restored
  prints.visible=ring.visible=restored&&!crossed
  ring.scale.setScalar(help?2:1.22)
  landing.visible=restored
  leaves.visible=crossed&&!prison
 }}
}
