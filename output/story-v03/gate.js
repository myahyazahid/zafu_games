import * as T from 'three'

// Draw the carved lines once. During the reveal, light rises across the relief.
function relief(lit){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const c=canvas.getContext('2d')
 c.translate(512,512)
 const gold=lit?'#fff4a2':'#b28e5c'
 function stroke(path,width=7,color=gold){
  const line=new Path2D(path)
  c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round'
  c.shadowColor=lit?'#ffae1d':'#1e141b'
  c.shadowBlur=lit?19:6;c.shadowOffsetY=lit?0:5
  c.stroke(line)
 }
 if(!lit){
  const rock=c.createRadialGradient(0,0,0,0,0,500)
  rock.addColorStop(0,'#8a7365');rock.addColorStop(.82,'#503f44');rock.addColorStop(1,'#332735')
  c.fillStyle=rock;c.beginPath();c.arc(0,0,506,0,Math.PI*2);c.fill()
  for(let i=0;i<9000;i++){
   c.fillStyle=i%2?'#ffebcb0b':'#150e190f'
   const a=i*2.4,r=496*Math.sqrt(Math.random())
   c.fillRect(Math.sin(a)*r,Math.cos(a)*r,3,4)
  }
  for(const r of [410,425,480,494])stroke('M0 '+r+'a'+r+' '+r+' 0 1 1 1 0',r===480?14:5)
  for(let i=0;i<32;i++){
   stroke('M0 -433L8 -452L0 -470L-8 -452Z',3)
   c.rotate(Math.PI/16)
  }
  stroke('M0 -404V-238M0 237V405',6,'#2d2331')
 }
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1)
  // Mirrored wrists, cupped palms and overlapping fingers.
  stroke('M354 204L260 124Q246 44 218 -2L142 -110Q124 -139 98 -121Q84 -110 104 -76L142 -5Q157 21 137 37Q102 65 43 33Q14 22 14 52Q12 86 101 129L175 157L248 318',12)
  stroke('M284 170Q269 106 209 89L137 37M215 283Q183 227 114 215L42 171',7)
  stroke('M243 52L206 -74L117 -175Q83 -203 70 -170L89 -124',9)
  stroke('M267 78L254 -55L184 -166L82 -222Q53 -232 40 -205L56 -182L82 -167',8)
  stroke('M303 127L305 -47L252 -152L126 -255L48 -265Q19 -263 26 -239L59 -222',8)
  stroke('M352 88Q386 -115 249 -239L141 -299L47 -297',5)
  stroke('M0 45Q-7 -43 60 -49Q59 -6 0 7',6)
  c.restore()
 }
 stroke('M0 41V-77M0 -77Q-33 -111 0 -147Q33 -111 0 -77Z',7)
 if(!lit){
  // Separate unlit seal below the hands.
  c.fillStyle='#191624'
  const leaf=new Path2D('M0 381Q-161 272 0 164Q161 272 0 381Z')
  c.fill(leaf);stroke(leaf,11,'#a38151')
  stroke('M0 372V207M0 294L45 243M0 326L-49 264',7,'#483b46')
 }
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 return texture
}
export function makeGate(scene,door){
 const slab=new T.Group()
 scene.add(slab);slab.add(door)
 const face=new T.PlaneGeometry(6.8,6.8)
 function disc(lit){
  const mat=new T.MeshBasicMaterial({map:relief(lit),transparent:true,depthWrite:false})
  const mesh=new T.Mesh(face,mat)
  mesh.position.set(0,11.65,lit?-13.95:-13.98)
  mesh.renderOrder=lit?2:1
  slab.add(mesh)
  return mesh
 }
 disc(false)
 const light=disc(true)

 const geo=new T.OctahedronGeometry(1)
 const mat=new T.MeshBasicMaterial({color:0xffdd70})
 const leaves=new T.InstancedMesh(geo,mat,72)
 const trail=[]
 scene.add(leaves)
 for(let i=0;i<72;i++){
  const z=Math.min(16,-10+i*.57),x=i<46?-1.65:-1.65-(i-46)*.46
  const leaf=new T.Object3D()
  leaf.position.set(x,4.27+4*T.MathUtils.smoothstep(16-z,0,28),z)
  leaf.scale.set(.095,.045,.234)
  leaf.rotation.set(.24,(i<46?0:-Math.PI/2)+.46*Math.sin(i*2),.4)
  leaf.userData.base=leaf.position.y
  trail.push(leaf)
 }
 const beacon=new T.Mesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({color:0xc368ff}))
 beacon.position.set(-14,6,16)
 scene.add(beacon)
 const pulse=new T.PointLight(0xc332ff,0,12)
 pulse.position.copy(beacon.position);scene.add(pulse)
 const seal=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0x82ffc3}))
 seal.position.set(0,9.84,-13.9);seal.scale.set(.38,.57,.11);scene.add(seal)
 slab.add(seal)
 return {update(age,time,restored=false,opening=0){
  slab.position.y=-11*opening
  slab.visible=opening<1
  seal.visible=restored
  const read=age>=0
  light.visible=read;leaves.visible=beacon.visible=read&&!restored
  pulse.intensity=0
  if(!read)return
  const progress=T.MathUtils.smoothstep(age,0,1.65)
  light.scale.y=Math.max(.001,progress)
  // Reveal the original UVs from the wrists upwards without stretching the drawing.
  light.position.y=11.65-3.4*(1-progress)
  light.material.map.repeat.y=progress
  light.material.opacity=1-.6*T.MathUtils.smoothstep(age,2.5,4)
  const glow=.5+.5*Math.cos((age-2.4)*3)
  beacon.scale.set(.24,1.3,.24).multiplyScalar(.6+glow)
  pulse.intensity=restored?0:glow*32
  leaves.count=Math.min(72,Math.max(0,Math.floor((age-1.8)/.027)))
  for(let i=0;i<leaves.count;i++){
   const leaf=trail[i]
   leaf.position.y=leaf.userData.base+.085*Math.sin(time*3-i)
   leaf.updateMatrix()
   leaves.setMatrixAt(i,leaf.matrix)
  }
  leaves.instanceMatrix.needsUpdate=true
 }}
}

