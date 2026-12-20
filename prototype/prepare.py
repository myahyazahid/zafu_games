"""Generate the browser-only GLB while preserving vertex data, clips and markers."""
import io,json,struct
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parent
b=(root.parent/'assets/characters/wildkeeper/animations/wildkeeper-v4.glb').read_bytes()
n=struct.unpack_from('<I',b,12)[0]
g=json.loads(b[20:20+n])
src=b[28+n:];dst=bytearray()
images={im['bufferView']:im for im in g['images']}
for i,view in enumerate(g['bufferViews']):
 offset=view.get('byteOffset',0)
 raw=src[offset:offset+view['byteLength']]
 if i in images:
  im=Image.open(io.BytesIO(raw)).convert('RGB')
  color=i==g['images'][0]['bufferView']
  size=2048 if color else 1024
  out=io.BytesIO()
  im.resize((size,size),Image.Resampling.LANCZOS).save(out,format='JPEG',quality=92 if color else 86,subsampling=0,optimize=True)
  images[i]['mimeType']='image/jpeg'
  raw=out.getvalue()
 view.update(byteOffset=len(dst),byteLength=len(raw))
 dst.extend(raw);dst.extend(bytes(-len(dst)%4))
g['buffers'][0]['byteLength']=len(dst)
js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
(root/'player.glb').write_bytes(struct.pack('<4s4I',b'glTF',2,len(js)+len(dst)+28,len(js),0x4e4f534a)+js+struct.pack('<II',len(dst),0x004e4942)+dst)
print('GLB',len(b),'->',len(js)+len(dst)+28)
