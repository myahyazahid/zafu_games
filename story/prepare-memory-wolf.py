from pathlib import Path
import zipfile,json,struct
z=zipfile.ZipFile(Path.home()/'Downloads/midium-poly-wolf-animal-3d-model-free.zip')
import numpy as np
b=z.read(z.namelist()[0]);end=20+struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:end]);data=b[end+8:]
def buf(i):
 v=j['bufferViews'][i];a=v.get('byteOffset',0);return data[a:a+v['byteLength']]
p=np.frombuffer(buf(j['accessors'][0]['bufferView']),'<f4').reshape(-1,3)
from PIL import Image
import io
tmp=Path(__file__).resolve().parents[1]/'tmp/5d'
tmp.mkdir(parents=True,exist_ok=True)
def chunk(b,t):return struct.pack('<II',len(b),t)+b
Image.MAX_IMAGE_PIXELS=300000000
images={im['bufferView']:im for im in j['images']}
out=bytearray()
for ix,v in enumerate(j['bufferViews']):
 raw=buf(ix)
 if ix in images:
  im=Image.open(io.BytesIO(raw));im.draft("RGB",(1536,1536))
  print(im.size)
  im.thumbnail((1024,1024) if ix==j['images'][0]['bufferView'] else (512,512))
  stream=io.BytesIO();im.convert('RGB').save(stream,'JPEG',quality=89,optimize=True)
  raw=stream.getvalue()
 v.update(byteOffset=len(out),byteLength=len(raw));out.extend(raw);out.extend(bytes(-len(out)%4))
j['buffers'][0]['byteLength']=len(out)
h=json.dumps(j).encode();h+=b' '*(-len(h)%4)
content=chunk(h,0x4e4f534a)+chunk(out,0x004e4942)
(tmp/'midium-small.glb').write_bytes(struct.pack('<4sII',b'glTF',2,len(content)+12)+content)
