"""Pack the six attributed Sketchfab downloads for G05. See docs/environment/mirror-hall-v03.md."""
import io,json,struct,zipfile,sys
from pathlib import Path
from PIL import Image
D=Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/'Downloads'
root=Path(__file__).resolve().parents[1]/'assets'
def chunk(b,t):return struct.pack('<II',len(b),t)+b
def pack(name,file,size):
 p=D/file
 if p.suffix=='.zip':
  with zipfile.ZipFile(p) as z:b=z.read(next(k for k in z.namelist() if k.endswith('.glb')))
 else:b=p.read_bytes()
 end=20+struct.unpack_from('<I',b,12)[0]
 j=json.loads(b[20:end])
 data=b[end+8:]
 if name=='king':
  j.pop('animations',None)
  names={'Pelvis':'pelvis','Spine1':'spine_03_000','Head':'head'}
  for s in 'LR':
   for a,c in zip(['UpperArm','ForeArm','Hand','Thigh','Calf','Foot','Finger'],['upperarm','lowerarm','hand','thigh','calf','foot','middle_01']):
    names[s+' '+a]=c+'_'+s.lower()
   names['Bip01 '+s+' Clavicle']='clavicle_'+s.lower()
  for n in j['nodes']:
   k=n['name'].split('_')[0].strip()
   if k in names:n['name']=names[k]
 if name=='beast':j['animations']=[a for a in j['animations'] if a['name'].startswith(('Wolf_creep','Wolf_Run','Wolf_Idle','Wolf_Walk'))]
 images={i['bufferView']:i for i in j['images']}
 out=bytearray()
 for ix,v in enumerate(j['bufferViews']):
  pos=v.get('byteOffset',0);raw=data[pos:pos+v['byteLength']]
  if ix in images:
   im=Image.open(io.BytesIO(raw));im.thumbnail((size,size),Image.Resampling.LANCZOS)
   stream=io.BytesIO()
   alpha='A' in im.getbands() and im.getchannel('A').getextrema()[0]<250
   if alpha:im.save(stream,'PNG',optimize=True)
   else:im.convert('RGB').save(stream,'JPEG',quality=87,optimize=True)
   images[ix]['mimeType']='image/png' if alpha else 'image/jpeg'
   raw=stream.getvalue()
  v.update(byteOffset=len(out),byteLength=len(raw))
  out.extend(raw);out.extend(bytes(-len(out)%4))
 j['buffers'][0]['byteLength']=len(out)
 h=json.dumps(j,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
 content=chunk(h,0x4e4f534a)+chunk(out,0x004e4942)
 folder=root/({'king':'characters/captain/runtime','beast':'characters/wolf/runtime'}.get(name,'environment/mirror-hall'))
 folder.mkdir(parents=True,exist_ok=True)
 path=folder/(name+'-v03.glb')
 path.write_bytes(struct.pack('<4sII',b'glTF',2,len(content)+12)+content)
 print(name,len(content),len(j['nodes']))
for args in [('king','armored_king.glb',512),('mask','vermilune-the-scarlet-reverie.zip',512),('beast','animated_wolf_scene.glb',512),('cage','rusty_dungeon_cage.glb',512),('door','old-wooden-gate-game-ready.zip',512),('frame','ornate_mirror_01_4k.glb',512)]:pack(*args)
