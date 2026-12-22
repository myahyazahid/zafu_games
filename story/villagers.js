import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Soft cross sections for cloth and faces. Batch the rigid parts of each joint.
export function villager(root,i,shade){
 const body=new T.Group(),head=new T.Group(),legs=[],arms=[],knees=[],elbows=[]
 const skin=i?0xb67d58:0xda9f78,cloak=i?0x26484c:0x702e38,trim=0xc99957,boot=0x362321
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide})
 const hair=i?0x302328:0x52332e,linen=0xb9a185
 let parts=[]
 function add(g,c,x,y,z,rx=0,ry=0,rz=0){
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  const a=new Float32Array(g.attributes.position.count*3),rgb=new T.Color(c)
  for(let j=0;j<a.length;j+=3)rgb.toArray(a,j)
  g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');parts.push(g)
 }
 function oval(c,x,y,z,w,h,d,rx,ry,rz){
  add(new T.SphereGeometry(1,14,10).scale(w,h,d),c,x,y,z,rx,ry,rz)
 }
 function loft(c,rows,fold=0){
  const p=[],ix=[],steps=32
  rows.forEach(([y,w,d,z=0],k)=>{
   for(let j=0;j<steps;j++){
    const a=j*Math.PI*2/steps,r=1+fold*Math.sin(9*a+k*.23)
    p.push(w*r*Math.sin(a),y,z+d*r*Math.cos(a))
    const v=k*steps+j,n=k*steps+(j+1)%steps
    if(k)ix.push(v-steps,n-steps,v,n-steps,n,v)
   }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals()
  add(g,c,0,0,0)
 }
 function finish(parent){
  const m=new T.Mesh(mergeGeometries(parts),cloth)
  parts=[];m.castShadow=false;m.receiveShadow=true;parent.add(m)
 }
 function joint(parent,x,y,z){const node=new T.Group();node.position.set(x,y,z);parent.add(node);return node}
 const shadow=new T.Mesh(new T.PlaneGeometry(1.26,.87),new T.MeshBasicMaterial({map:shade,color:0x130e1b,transparent:true,opacity:.78,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.062;body.add(shadow)
 root.add(body);body.add(head);head.position.set(0,1.545,.03)
 loft(cloak,[[.53,.269,.192],[.66,.24,.181],[.92,.157,.128],[1.05,.144,.116],[1.26,.203,.14],[1.34,.204,.116],[1.39,.087,.077]],.034)
 loft(trim,[[.537,.27,.194],[.558,.268,.193]],.034)
 loft(boot,[[.926,.17,.14],[1.005,.167,.138]])
 oval(trim,0,.967,.142,.043,.038,.011)
 oval(boot,-.161,.904,.071,.084,.107,.055)
 oval(skin,0,1.39,0,.074,.12,.065)
 for(const s of [-1,1]){
  oval(cloak,s*.14,1.32,-.014,.139,.082,.15,0,0,-s*.21)
  oval(linen,s*.073,1.283,.112,.033,.14,.036,.22,0,-s*.6)
 }
 oval(trim,0,1.188,.161,.027,.033,.016)
 for(const s of [-1,1]){
  oval(trim,s*.095,.739,.146,.009,.191,.009,.20,0,s*.25)
  oval(boot,s*.114,.966,.092,.014,.052,.022,0,s*.67)
  oval(trim,s*.196,1.322,.106,.053,.014,.026,0,0,-s*.29)
 }
 for(const y of [1.05,1.106,1.162])oval(trim,0,y,.14,.012,.012,.016)
 oval(0x155b60,0,1.188,.177,.015,.02,.009)
 finish(body)
 // Hood behind the jaw and a shaped brow, chin, nose and inset eyes.
 oval(cloak,0,.014,-.064,.169,.206,.15)
 loft(skin,[[-.137,.037,.046,.064],[-.118,.072,.079,.038],[-.062,.104,.103,.025],[.002,.119,.114,.014],[.074,.116,.109,.009],[.13,.074,.067,0],[.15,.02,.035]])
 for(const s of [-1,1]){
  oval(cloak,s*.133,.012,-.001,.045,.173,.119,0,0,s*.077)
  oval(linen,s*.124,.018,.099,.009,.141,.011,0,0,s*.082)
  oval(hair,s*.091,-.039,.099,.014,.093,.016,.07,0,s*.13)
  oval(hair,s*.099,.013,.064,.026,.112,.044,0,0,s*.12)
  oval(0x301d20,s*.048,.001,.121,.033,.013,.008,0,s*.32,-s*.14)
  oval(hair,s*.052,.029,.12,.038,.007,.009,0,s*.36,s*.27)
  oval(0x885148,s*.054,-.023,.116,.024,.003,.005,0,s*.37)
 }
 for(let k=-3;k<=3;k++)oval(hair,k*.027,.104-.003*k*k,.083,.032,.062,.045,.24,.11*k,-.36)
 oval(cloak,0,.138,-.008,.157,.077,.146,-.25)
 oval(skin,0,-.022,.126,.016,.044,.019,-.24)
 oval(skin,0,-.052,.142,.019,.012,.014)
 oval(0x6e3733,0,-.083,.119,.035,.006,.006)
 if(i)oval(hair,0,-.126,.074,.072,.052,.046,-.4)
 finish(head)
 const glow=new T.MeshBasicMaterial({color:new T.Color(2.7,.16,4.7)})
 for(const s of [-1,1]){
  const eye=new T.Mesh(new T.SphereGeometry(.0095,10,7),glow)
  eye.position.set(s*.048,.001,.13);head.add(eye)
  const leg=joint(body,s*.105,.83,0),knee=joint(leg,0,-.399,.015)
  oval(0x403340,0,-.203,0,.098,.263,.101);finish(leg)
  oval(boot,0,-.184,0,.077,.229,.082)
  oval(boot,0,-.365,.045,.078,.067,.146)
  oval(0x714634,0,-.09,0,.087,.043,.092);finish(knee)
  legs.push(leg);knees.push(knee)
  const arm=joint(body,s*.211,1.296,0),elbow=joint(arm,0,-.302,0)
  oval(cloak,0,-.136,0,.078,.217,.084)
  oval(trim,0,-.247,0,.073,.019,.078);finish(arm)
  oval(linen,0,-.122,.008,.064,.174,.065)
  oval(boot,0,-.217,.008,.06,.059,.063)
  oval(skin,0,-.314,.012,.048,.077,.038)
  oval(skin,-s*.041,-.305,.042,.018,.041,.019)
  for(let k=0;k<4;k++)oval(skin,(k-1.5)*.018,-.382+.007*Math.abs(k-1.5),.021,.011,.039,.013,-.24)
  finish(elbow);arms.push(arm);elbows.push(elbow)
 }
 function pose(t,travel,rush,window=false){
  shadow.visible=!window
  const pace=travel?1:0
  head.rotation.set(window?.06+.055*Math.sin(t*3):.08+.16*rush,.13*Math.sin(t*1.7+i),.042*Math.sin(t*2.6))
  head.position.y=1.545+.006*Math.sin(4*t)
  for(let j=0;j<2;j++){
   const stride=Math.sin(t*12+j*Math.PI)*pace
   legs[j].rotation.x=-stride*.54
   knees[j].rotation.x=.055+.55*Math.max(0,-Math.cos(t*12+j*Math.PI))*pace
   arms[j].rotation.set(window?-.42:-.07+.44*stride-rush*.94,0,(j?1:-1)*(.16+.11*rush))
   elbows[j].rotation.x=window?-1.07:-.27-.39*pace
  }
 }
 return {body,legs,pose,retreat:new T.Vector3()}
}
