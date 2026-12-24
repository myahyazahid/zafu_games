"""Build standalone Ash Court skins, shared combat clips and equipment from KayKit CC0."""
import json,struct,sys,concurrent.futures
from pathlib import Path
from urllib.request import urlopen
root=Path(__file__).resolve().parents[1]
src=root/'tmp/5b2'
dest=root/'assets/characters/ash-guard/runtime'
dest.mkdir(parents=True,exist_ok=True)
src.mkdir(parents=True,exist_ok=True)
skins=['Warrior','Minion','Rogue']
gear=['Blade','Axe','Crossbow','Arrow','Shield_Small_A','Quiver']
if '--fetch' in sys.argv:
    base='https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0/15b62b9bad122f72926c10fb14d622c73819fa54/'
    def fetch(path):
        with urlopen(base+path,timeout=45) as response:
            (src/Path(path).name).write_bytes(response.read())
    prefix='addons/kaykit_character_pack_skeletons/'
    files=['LICENSE.txt']+[prefix+'Characters/gltf/Skeleton_'+role+'.glb' for role in skins]
    files+=[prefix+'Assets/gltf/Skeleton_'+role+ext for role in gear for ext in ['.bin','.gltf']]
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        list(pool.map(fetch,files))
assert 'CC0' in (src/'LICENSE.txt').read_text()
clips='Idle_Combat Running_A Running_Strafe_Left Running_Strafe_Right Walking_Backwards 1H_Melee_Attack_Chop 1H_Melee_Attack_Jump_Chop 1H_Melee_Attack_Slice_Horizontal 1H_Melee_Attack_Stab 2H_Ranged_Aiming 2H_Ranged_Shoot 2H_Ranged_Reload Hit_A Hit_B Death_A Death_B Block_Attack'.split()
def save(j,buf,name):
    # Keep only referenced views. One animation bank serves all three bodies.
    views,access,remap,seen=[],[],{},{}
    out=bytearray()
    def copy(i):
        if i not in seen:
            v=j['bufferViews'][i].copy()
            start=v.get('byteOffset',0)
            v['byteOffset']=len(out)
            out.extend(buf[start:start+v['byteLength']])
            out.extend(bytes(-len(out)%4))
            seen[i]=len(views)
            views.append(v)
        return seen[i]
    def attr(i):
        if i not in remap:
            a=j['accessors'][i].copy()
            a['bufferView']=copy(a['bufferView'])
            remap[i]=len(access)
            access.append(a)
        return remap[i]
    for m in j['meshes']:
        for prim in m['primitives']:
            prim['indices']=attr(prim['indices'])
            prim['attributes']={k:attr(v) for k,v in prim['attributes'].items()}
    for skin in j.get('skins',[]):skin['inverseBindMatrices']=attr(skin['inverseBindMatrices'])
    for image in j.get('images',[]):image['bufferView']=copy(image['bufferView'])
    for a in j.get('animations',[]):
        channels=[];samplers=[]
        for c in a['channels']:
            n=j['nodes'][c['target']['node']]['name']
            s=a['samplers'][c['sampler']].copy()
            prop=c['target']['path']
            if n not in bones or prop=='scale' or (prop=='translation' and n not in ['hips','root']):continue
            s['input']=attr(s['input']);s['output']=attr(s['output'])
            c['sampler']=len(samplers)
            channels.append(c);samplers.append(s)
        a.update(channels=channels,samplers=samplers)
    j.update(bufferViews=views,accessors=access,buffers=[dict(byteLength=len(out))])
    meta=json.dumps(j,separators=(',',':')).encode()
    meta+=b' '*(-len(meta)%4)
    (dest/(name.lower().replace('_','-')+'-v01.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(meta)+len(out),len(meta),b'JSON')+meta+struct.pack('<I4s',len(out),b'BIN\0')+out)
    print(name,len(meta)+len(out)+28)
for role in skins:
    b=(src/('Skeleton_'+role+'.glb')).read_bytes()
    size=int.from_bytes(b[12:16],'little')
    j=json.loads(b[20:20+size])
    bones={j['nodes'][i]['name'] for i in j['skins'][0]['joints'][:23]}
    if role=='Warrior':
        j['animations']=[a for a in j['animations'] if a['name'] in clips]
        assert len(clips)==len(j['animations'])
    else:del j['animations']
    save(j,b[28+size:],role)
for name in gear:
    path=src/('Skeleton_'+name+'.gltf')
    j=json.loads(path.read_text())
    for k in ['images','textures','samplers','materials']:j.pop(k,None)
    for m in j['meshes']:
        for p in m['primitives']:p.pop('material',None)
    save(j,path.with_suffix('.bin').read_bytes(),name)
