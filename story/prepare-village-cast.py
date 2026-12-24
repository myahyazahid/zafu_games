import json,struct,io,sys
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]
out=root/'assets/characters/village-cast'
tmp=root/'tmp/5d'
names=['eclipse-soldier','eclipse-elite','village-man','village-witch']
def glb(path):
 b=path.read_bytes()
 size=struct.unpack_from('<I',b,12)[0]
 return json.loads(b[20:20+size]),b[28+size:]
def write(path,j,data):
 raw=json.dumps(j,separators=(',',':')).encode()
 raw+=b' '*(-len(raw)%4)
 path.parent.mkdir(exist_ok=True,parents=True)
 path.write_bytes(struct.pack('<4sIIII',b'glTF',2,len(raw)+len(data)+28,len(raw),0x4e4f534a)+raw+struct.pack('<II',len(data),0x004e4942)+data)
def rig_elite(j,buf):
 import numpy as np
 # Bind in authored model coordinates. The pommel, hand and point are one rigid island.
 bones=[]
 def joint(name,pos,parent=None):
  node={'name':name,'translation':list(np.subtract(pos,bones[parent][1] if parent is not None else [0,0,0]))}
  index=len(j['nodes']);j['nodes'].append(node)
  j['nodes'][2 if parent is None else bones[parent][0]].setdefault('children',[]).append(index)
  bones.append((index,pos))
  return len(bones)-1
 hip=joint('Hips',[0,-.045,.18])
 chest=joint('Chest',[0,.29,.17],hip)
 head=joint('Head',[0,.555,.18],chest)
 cape=joint('Cape',[0,.42,-.02],chest)
 limbs=[]
 for side,k in [('R',-1),('L',1)]:
  arm=joint('Arm'+side,[k*.213,.445,.168],chest)
  elbow=joint('Elbow'+side,[k*.326,.222,.171],arm)
  hand=joint('Hand'+side,[-.407,.089,.546] if k<0 else [.36,-.045,.294],elbow)
  thigh=joint('Thigh'+side,[k*.137,-.05,.172],hip)
  knee=joint('Knee'+side,[k*.197,-.472,.214],thigh)
  foot=joint('Foot'+side,[k*.258,-.862,.164],knee)
  limbs.append((arm,elbow,hand,thigh,knee,foot))
 def attr(arr,kind,typ):
  j['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=arr.nbytes))
  buf.extend(arr.tobytes())
  j['accessors'].append(dict(bufferView=len(j['bufferViews'])-1,componentType=typ,count=len(arr),type=kind))
  return len(j['accessors'])-1
 inv=np.tile(np.eye(4,dtype='<f4'),(len(bones),1,1))
 for i,(_,pos) in enumerate(bones):inv[i,3,:3]=np.negative(pos)
 j['skins']=[dict(joints=[b[0] for b in bones],inverseBindMatrices=attr(inv,'MAT4',5126),skeleton=bones[0][0])]
 j['nodes'][4]['skin']=0
 a=j['meshes'][0]['primitives'][0]['attributes']
 acc=j['accessors'][a['POSITION']]
 offset=j['bufferViews'][acc['bufferView']]['byteOffset']+acc.get('byteOffset',0)
 points=np.frombuffer(buf,dtype='<f4',count=acc['count']*3,offset=offset).reshape(-1,3).copy()
 ids=np.zeros((len(points),4),dtype='<u1')
 weights=np.zeros_like(ids)
 def blend(i,a,b,f):
  f=max(0,min(1,f));w=round(255*f*f*(3-2*f))
  ids[i,:2]=[a,b];weights[i,:2]=[255-w,w]
 for i,(x,y,z) in enumerate(points):
  arm,elbow,hand,thigh,knee,foot=limbs[int(x>0)]
  r=abs(x)
  if x<-.19 and z>.46:blend(i,hand,hand,1)
  elif y>.5 and (r<.205 or y>.63):blend(i,chest,head,(y-.5)/.118)
  elif z<-.055 or (z<.024 and y<.12):blend(i,chest,cape,(.32-y)/.34)
  elif r>.244 and y>-.19 and (y>.15 or z>.08):
   if x<0 and z>.32:blend(i,elbow,hand,(z-.32)/.135)
   elif y>.345:blend(i,chest,arm,(r-.226)/.124)
   elif y>.095:blend(i,arm,elbow,(.292-y)/.13)
   else:blend(i,elbow,hand,((z-.375)/.12 if x<0 else (.042-y)/.11))
  elif y<-.022 and (r>.115 or y<-.69):
   if y>-.35:blend(i,hip,thigh,(-.04-y)/.2)
   elif y>-.69:blend(i,thigh,knee,(-.39-y)/.16)
   else:blend(i,knee,foot,(-.76-y)/.12)
  else:blend(i,hip,chest,(y-.015)/.245)
 # Smooth across welded seams so the pauldron and wrist don't pull single triangles.
 ix=j['accessors'][j['meshes'][0]['primitives'][0]['indices']]
 faces=np.frombuffer(buf,dtype='<u4' if ix['componentType']==5125 else '<u2',count=ix['count'],offset=j['bufferViews'][ix['bufferView']]['byteOffset']+ix.get('byteOffset',0)).reshape(-1,3).copy()
 _,weld=np.unique(points.round(5),axis=0,return_inverse=True)
 weld=weld.reshape(-1)
 src=weld[faces.reshape(-1)];dst=weld[np.roll(faces,-1,axis=1).reshape(-1)]
 w=np.zeros((len(points),len(bones)))
 np.add.at(w,(np.arange(len(points))[:,None],ids),weights/255)
 for _ in range(5):
  sums=np.zeros_like(w)
  np.add.at(sums,weld,w*2)
  np.add.at(sums,src,w[faces.reshape(-1)])
  np.add.at(sums,dst,w[faces.reshape(-1)]*2)
  w=sums[weld]/np.maximum(sums[weld].sum(1,keepdims=True),1e-6)
 x,y,z=points.T
 sword=(x<-.19)&(z>.525)
 w[sword]=0;w[sword,6]=1
 ids=w.argsort(axis=1)[:,-4:][:,::-1].astype('u1')
 values=np.take_along_axis(w,ids,axis=1)
 weights=np.round(255*values/values.sum(1,keepdims=True)).astype('u1')
 weights[:,0]=255-weights[:,1:].sum(1)
 a['JOINTS_0']=attr(ids,'VEC4',5121)
 a['WEIGHTS_0']=attr(weights,'VEC4',5121)
 j['accessors'][-1]['normalized']=True
for idx,name in enumerate(names):
 source=out/'hasil'/(name+'-v01.glb')
 j,data=glb(source)
 print(name,[(m.get('pbrMetallicRoughness',{}).get('baseColorTexture',{}).get('index'),m.get('alphaMode')) for m in j['materials']])
 for mat in j['materials']:
  spec=mat.get('extensions',{}).get('KHR_materials_pbrSpecularGlossiness',{})
  if 'diffuseTexture' in spec:mat['pbrMetallicRoughness']={'baseColorTexture':spec['diffuseTexture']}
  for k in ['normalTexture','occlusionTexture','emissiveTexture','extensions']:mat.pop(k,None)
  m=mat.setdefault('pbrMetallicRoughness',{})
  m.pop('metallicRoughnessTexture',None)
  m.update(metallicFactor=.24 if idx<2 else .02,roughnessFactor=.63)
 used={j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]['source'] for m in j['materials'] if 'baseColorTexture' in m['pbrMetallicRoughness']}
 images={}
 for i,img in enumerate(j['images']):
  n=img['bufferView'];v=j['bufferViews'][n];start=v.get('byteOffset',0)
  im=Image.open(io.BytesIO(data[start:start+v['byteLength']]))
  size=(1024 if idx<2 else 512) if i in used else 1
  im.thumbnail((size,size))
  raw=io.BytesIO();im.save(raw,'WEBP',quality=84);images[n]=raw.getvalue();img['mimeType']='image/webp'
 for t in j['textures']:
  t['extensions']={'EXT_texture_webp':{'source':t.pop('source')}}
 j['extensionsUsed']=['EXT_texture_webp']
 j['extensionsRequired']=['EXT_texture_webp']
 j.pop('animations',None)
 # Strip unused UV channels, T-pose tracks and unreferenced binary ranges.
 for mesh in j['meshes']:
  for prim in mesh['primitives']:
   a=prim['attributes']
   for channel in list(a):
    if channel.startswith('TEXCOORD_') and channel!='TEXCOORD_0':del a[channel]
 refs=[]
 for mesh in j['meshes']:
  for prim in mesh['primitives']:
   refs.append((prim,'indices'))
   for item in [prim['attributes']]+prim.get('targets',[]):refs.extend((item,k) for k in item)
 refs.extend((s,'inverseBindMatrices') for s in j.get('skins',[]))
 def remap(key,pairs):
  idxs=sorted(set(v[k] for v,k in pairs if k in v))
  j[key]=[j[key][i] for i in idxs]
  for v,k in pairs:
   if k in v:v[k]=idxs.index(v[k])
  return idxs
 remap('accessors',refs)
 views=remap('bufferViews',[(v,'bufferView') for v in j['accessors']+j['images']])
 buf=bytearray()
 for i,v in enumerate(j['bufferViews']):
  start=v.get('byteOffset',0);block=images.get(views[i],data[start:start+v['byteLength']])
  if idx==1 and v.get('byteStride')==8:block=block[:19434*8]
  v.update(byteOffset=len(buf),byteLength=len(block));buf+=block;buf+=bytes(-len(buf)%4)
 if idx==1:rig_elite(j,buf)
 # Preserve the glTF layout while limiting attribute precision before DEFLATE.
 import numpy as np
 for mesh in j['meshes']:
  for prim in mesh['primitives']:
   for channel,i in prim['attributes'].items():
    a=j['accessors'][i]
    if a['componentType']!=5126:continue
    v=j['bufferViews'][a['bufferView']]
    count=int(a['type'][-1])
    stream=np.ndarray((a['count'],count),dtype='<f4',buffer=buf,offset=v['byteOffset']+a.get('byteOffset',0),strides=(v.get('byteStride',4*count),4))
    if channel=='POSITION':
     step=max(float(np.max(np.ptp(stream,axis=0))),.01)/16384
     stream[:]=np.round(stream/step)*step
     a.update(min=stream.min(0).tolist(),max=stream.max(0).tolist())
    elif channel=='NORMAL':stream[:]=np.round(stream*256)/256
    elif channel=='TEXCOORD_0':stream[:]=np.round(stream*4096)/4096
    elif channel=='WEIGHTS_0':
     stream[:]=np.round(stream*255)/255
     stream[:]/=np.maximum(stream.sum(axis=1,keepdims=True),.0001)
    del stream
 j['buffers'][0]['byteLength']=len(buf)
 write(out/'runtime'/(name+'-v01.glb'),j,buf)
 print(len(buf))
