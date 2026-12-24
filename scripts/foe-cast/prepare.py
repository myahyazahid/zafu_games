"""Turn the eleven downloaded enemies into one runtime format.

Every humanoid becomes a single skinned mesh with one atlas and the same small skeleton
(Hips, Chest, Head, optional Cape and Wings, plus arm and leg chains), facing +Z with the
weapon in the right hand. story/foe-cast.js drives that skeleton with the shared motion bank.
Usage: python prepare.py [id ...]   Needs numpy, scipy, Pillow, Node and meshoptimizer.
"""
import io,json,struct,subprocess,sys,tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
from source import Source
from models import MODELS

ROOT=Path(__file__).resolve().parents[2]
PEOPLE=ROOT/'assets/characters'
LIMB=['Arm','Elbow','Hand','Thigh','Knee','Foot']
PARENT=dict(Chest='Hips',Head='Chest',Cape='Hips',WingL='Chest',WingR='Chest')
for s in 'LR':PARENT.update({'Arm'+s:'Chest','Elbow'+s:'Arm'+s,'Hand'+s:'Elbow'+s,'Thigh'+s:'Hips','Knee'+s:'Thigh'+s,'Foot'+s:'Knee'+s})

def linear(a):return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
def srgb(a):return np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,0)**(1/2.4)-.055)

def pb_map(m):return m.get('pbrMetallicRoughness',{}).get('metallicRoughnessTexture')

def load(spec):
    """Oriented parts in metres, feet at zero."""
    s=Source(PEOPLE/spec['id']/'hasil'/(spec['id']+'-v01.glb'))
    y=np.radians(spec.get('yaw',0));turn=np.array([[np.cos(y),0,np.sin(y)],[0,1,0],[-np.sin(y),0,np.cos(y)]])
    if spec.get('mirror'):turn=np.diag([-1,1,1])@turn
    parts=[]
    for i,p in enumerate(s.parts()):
        if i in spec.get('drop',()):continue
        p['index']=i;p['src']=s;p['raw']=p['pos']@turn.T;p['nor']=p['nor']@turn.T
        if spec.get('mirror'):p['faces']=p['faces'][:,::-1]
        parts.append(p)
    lo,hi=spec['span'];scale=spec['height']/(hi-lo);x0,z0=spec.get('centre',(0,0))
    place=lambda a:(np.asarray(a,float)-[x0,lo,z0])*scale
    for p in parts:p['pos']=place(p['raw'])
    if 'weapon' in spec:
        # Seat a separate weapon in the resting hand: grip at the palm, blade along `aim`.
        k=spec['weapon'];other=Source(ROOT/k['file']);aim=np.array(k['aim'],float);aim/=np.linalg.norm(aim)
        for p in other.parts():
            a=p['pos'];c=a.mean(0);axis=np.linalg.svd((a-c)[::7],full_matrices=False)[2];along=(a-c)@axis[0]
            if k.get('turn'):axis[0]*=-1;along=-along
            size=k['length']/np.ptp(along);flat=np.cross(aim,k['edge']);flat/=np.linalg.norm(flat);edge=np.cross(flat,aim)
            if np.linalg.det(np.array([axis[0],axis[1],axis[2]]))<0:axis[2]*=-1
            turnto=np.array([aim,edge,flat]).T@axis
            if np.linalg.det(turnto)<0:turnto=np.array([aim,edge,-flat]).T@axis
            start=c+axis[0]*(along.min()+k['grip']/size)
            p.update(pos=(a-start)@turnto.T*size+place(k['hand']),nor=p['nor']@turnto.T,index=90,src=other)
            p['raw']=p['pos'].copy();parts.append(p)
    node=lambda name:place(turn@s.world[next(i for n,i in s.names.items() if n.startswith(name))][:3,3])
    joints={k:(node(v) if isinstance(v,str) else place(v)) for k,v in spec['joints'].items()}
    return s,parts,joints,scale,place

def atlas(s,parts,spec):
    """Pack each material's maps into shared colour, normal and glow sheets."""
    sets,keys=[],{}
    for p in parts:
        src=p.get('src',s);m=src.j['materials'][p['material']];pb=m.get('pbrMetallicRoughness',{});sg=m.get('extensions',{}).get('KHR_materials_pbrSpecularGlossiness',{})
        col=pb.get('baseColorTexture') or sg.get('diffuseTexture')
        key=(id(src),src.j['textures'][col['index']]['source'],tuple(sg.get('diffuseFactor',[1,1,1,1])))
        if key not in keys:keys[key]=len(sets);sets.append((m,col,key[2],src))
        p['set']=keys[key]
        # A tile outside the first UV square repeats the same picture. Fold it back per face.
        uv=p['uv'];f=p['faces'];tile=np.floor(uv[f].mean(1)+1e-6)
        if np.any(tile):
            pairs=np.concatenate([f.reshape(-1,1),np.repeat(tile,3,0)],1)
            u,inv=np.unique(pairs,axis=0,return_inverse=True);pick=u[:,0].astype(int)
            for k in ['pos','raw','nor','joints','weights']:
                if p.get(k) is not None:p[k]=p[k][pick]
            p['uv']=uv[pick]-u[:,1:];p['faces']=inv.reshape(-1,3)
        p['uv']=np.clip(p['uv'],0,1)
    # Crop to the used part of every picture before packing.
    boxes=[]
    for i in range(len(sets)):
        uv=np.concatenate([p['uv'] for p in parts if p['set']==i]);boxes.append((np.maximum(uv.min(0)-.004,0),np.minimum(uv.max(0)+.004,1)))
    if len(sets)==1:boxes=[(np.zeros(2),np.ones(2))]
    W,H=spec.get('sheet',(1024,1024));k=spec.get('texel',1.)
    while True:
        tiles=[np.maximum(8,np.ceil((b-a)*1024*k*spec.get('weight',{}).get(i,1))).astype(int) for i,(a,b) in enumerate(boxes)]
        at=[None]*len(sets);x=y=row=0;ok=True
        for i in sorted(range(len(sets)),key=lambda i:-tiles[i][1]):
            w,h=tiles[i]
            if x+w>W:x,y,row=0,y+row,0
            if x+w>W or y+h>H:ok=False;break
            at[i]=(x,y);x+=w;row=max(row,h)
        if ok:break
        k*=.97
    colour=np.zeros((H,W,4),np.uint8);normal=np.full((H,W,3),(128,128,255),np.uint8);glow=np.zeros((H,W,3),np.uint8);lit=False
    for i,(m,col,tint,src) in enumerate(sets):
        a,b=boxes[i];w,h=tiles[i];x,y=at[i]
        def cut(t,mode):
            im=src.image(t).convert(mode);box=(a[0]*im.width,a[1]*im.height,b[0]*im.width,b[1]*im.height)
            return np.asarray(im.resize((int(w),int(h)),Image.LANCZOS,box=box))
        c=cut(col,'RGBA').astype(float)/255;ao=m.get('occlusionTexture')
        rgb=linear(c[...,:3])*np.array(tint[:3])*spec.get('gain',1)
        if ao:rgb*=(1-spec.get('ao',.6)*(1-cut(ao,'RGB')[...,:1]/255.))
        shine=pb_map(m)
        # The runtime has no metal map. Darken bright metal so it does not read as chalk.
        if shine:rgb*=1-spec.get('steel',.45)*cut(shine,'RGB')[...,2:]/255.
        colour[y:y+h,x:x+w,:3]=(255*srgb(np.clip(rgb,0,1))).round();colour[y:y+h,x:x+w,3]=255 if m.get('alphaMode') is None else (255*c[...,3]).round()
        if m.get('normalTexture'):
            n=cut(m['normalTexture'],'RGB').copy()
            if spec.get('mirror'):n[...,0]=255-n[...,0]
            normal[y:y+h,x:x+w]=n
        if m.get('emissiveTexture'):
            e=cut(m['emissiveTexture'],'RGB')
            if e.max()>40:glow[y:y+h,x:x+w]=e;lit=True
        for p in parts:
            if p['set']==i:p['uv']=((p['uv']-a)/(b-a)*(np.array([w,h])-1)+.5+np.array([x,y]))/np.array([W,H])
    return colour,normal,glow if lit else None

def segments(j):
    """Line pieces that own the skin around them. Radius makes the torso win over the limbs."""
    out=[]
    def seg(b,a,c,r=1.):out.append((b,np.asarray(a,float),np.asarray(c,float),r))
    neck=(j['Chest']+j['Head'])/2
    seg('Hips',j['Hips'],(j['Hips']*.55+j['Chest']*.45),1.9);seg('Chest',j['Chest'],j['Head'],1.9)
    seg('Head',j['Head'],j.get('Crown',j['Head']+[0,.22,.04]),1.5)
    for s in 'LR':
        c=[j[b+s] for b in LIMB]
        seg('Hips',j['Hips'],j['Hips']*.35+c[3]*.65,1.5);seg('Chest',neck,neck*.25+c[0]*.75,1.5)
        seg('Arm'+s,c[0],c[1]);seg('Elbow'+s,c[1],c[2]);seg('Hand'+s,c[2],j.get('Tip'+s,c[2]+(c[2]-c[1])*.45))
        seg('Thigh'+s,c[3],c[4],1.15);seg('Knee'+s,c[4],c[5],1.1);seg('Foot'+s,c[5],j.get('Toe'+s,[c[5][0],.04,c[5][2]+.2]))
    for name,path in j.items():
        if name.startswith('_'):
            for a,b in zip(path,path[1:]):seg(name[1:].split('.')[0],a,b,1.)
    return out

def bind(pos,faces,joints,bones,cells=84):
    """Distance through a filled voxel body, so a hand beside the hip never drags the hip."""
    lo=pos.min(0);size=(pos.max(0)-lo)[1]/cells
    tri=pos[faces];area=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)/2
    n=np.clip(area/size**2*6,3,3000).astype(int);i=np.repeat(np.arange(len(faces)),n)
    r=np.random.default_rng(3).random((len(i),2));q=r.sum(1)>1;r[q]=1-r[q]
    pts=np.vstack([pos,tri[i,0]+(tri[i,1]-tri[i,0])*r[:,:1]+(tri[i,2]-tri[i,0])*r[:,1:]])
    cell=lambda a:np.floor((a-lo)/size).astype(int)+2
    grid=np.zeros(cell(pos.max(0))+3,bool);grid[tuple(cell(pts).T)]=True
    body=ndimage.binary_fill_holes(ndimage.binary_closing(grid,iterations=1))|grid
    ids=-np.ones(body.shape,int);where=np.argwhere(body);ids[body]=np.arange(len(where))
    rows,cols,vals=[],[],[]
    for d in np.ndindex(3,3,3):
        d=np.array(d)-1
        if tuple(d)<=(0,0,0):continue
        a=ids[tuple(where.T)];b=ids[tuple((where+d).T)];ok=b>=0
        rows.append(a[ok]);cols.append(b[ok]);vals.append(np.full(ok.sum(),np.linalg.norm(d)*size))
    graph=coo_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),shape=(len(where),)*2).tocsr()
    centre=(where-1.5)*size+lo;tree=cKDTree(centre);best=np.full((len(where),len(bones)),1e3)
    for name,a,b,radius in segments(joints):
        if name not in bones:continue
        line=a+(b-a)*np.linspace(0,1,24)[:,None];near,seed=tree.query(line);seed=np.unique(seed)
        d=dijkstra(graph,directed=False,indices=seed,min_only=True)
        # Exact distance inside the seed cells keeps joints crisp.
        t=np.clip(((centre-a)@(b-a))/max((b-a)@(b-a),1e-9),0,1);straight=np.linalg.norm(centre-a-t[:,None]*(b-a),axis=1)
        d=np.where(np.isfinite(d),np.maximum(d,straight),straight*2.2+size*4)
        k=bones.index(name);best[:,k]=np.minimum(best[:,k],d/radius)
    d=best[ids[tuple(cell(pos).T)]]
    w=1/(d+size*.35)**5
    return w/w.sum(1,keepdims=True)

def relax(pos,faces,w,steps):
    _,weld=np.unique(pos.round(4),axis=0,return_inverse=True);weld=weld.reshape(-1);n=weld.max()+1
    f=weld[faces];a=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);a=np.concatenate([a,a[:,::-1]])
    g=coo_matrix((np.ones(len(a)),(a[:,0],a[:,1])),shape=(n,n)).tocsr();g.data[:]=1
    deg=np.maximum(np.asarray(g.sum(1)),1);u=np.zeros((n,w.shape[1]));c=np.zeros(n)
    np.add.at(u,weld,w);np.add.at(c,weld,1);u/=c[:,None]
    for _ in range(steps):u=(u+g@u/deg)/2
    return u[weld]

def humanoid(spec):
    s,parts,joints,scale,place=load(spec);print('==',spec['id'])
    if 'trim' in spec:spec['trim'](parts)
    colour,normal,glow=atlas(s,parts,spec)
    bones=[b for b in ['Hips','Chest','Head','Cape','WingL','WingR']+[b+k for k in 'LR' for b in LIMB] if b in joints]
    base=np.cumsum([0]+[len(p['pos']) for p in parts])
    cat=lambda k:np.concatenate([p[k] for p in parts])
    pos,raw,nor,uv=cat('pos'),cat('raw'),cat('nor'),cat('uv');faces=np.concatenate([p['faces']+b for p,b in zip(parts,base)])
    part=np.concatenate([np.full(len(p['pos']),p['index']) for p in parts])
    if 'ribs' in spec:joints.update({'_'+k:[place(a) for a in v] for k,v in spec['ribs'].items()})
    if 'names' in spec:
        # Keep the author's own skin weights and fold extra bones into the shared chain.
        owner={}
        for i,n in enumerate(s.j['nodes']):
            k=i
            while k is not None:
                hit=[b for b,v in spec['names'].items() if s.j['nodes'][k].get('name','').startswith(v)]
                if hit:owner[i]=bones.index(hit[0]);break
                k=s.parent[k]
        w=np.zeros((len(pos),len(bones)))
        for p,b in zip(parts,base):
            for c in range(p['joints'].shape[1]):np.add.at(w,(np.arange(len(p['pos']))+b,[owner.get(q,0) for q in p['joints'][:,c]]),p['weights'][:,c])
    else:
        w=relax(pos,faces,bind(pos,faces,joints,bones),spec.get('smooth',5))
    for test,upper,lower,y0,y1 in spec.get('blend',()):
        m=test(raw,part);t=np.clip((raw[m,1]-y0)/(y1-y0),0,1);t=t*t*(3-2*t)
        w[m]=0;w[m,bones.index(upper)]=1-t;w[m,bones.index(lower)]=t
    for test,bone in spec.get('rigid',()):
        m=test(raw,part);w[m]=0;w[m,bones.index(bone)]=1;print('  rigid',bone,m.sum())
    if spec.get('soften'):
        # This export has one flat normal per triangle. Average across the surface up to 60 degrees.
        tri=pos[faces];fn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);unit=fn/np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12)
        _,weld=np.unique(pos.round(5),axis=0,return_inverse=True);weld=weld.reshape(-1)[faces]
        near=[[] for _ in range(weld.max()+1)]
        for q,row in enumerate(weld):
            for v in row:near[v].append(q)
        pos,uv,w,nor=pos[faces.reshape(-1)],uv[faces.reshape(-1)],w[faces.reshape(-1)],np.zeros((faces.size,3))
        for q,row in enumerate(weld):
            for c,v in enumerate(row):
                k=np.array(near[v]);nor[q*3+c]=fn[k[unit[k]@unit[q]>.5]].sum(0)
        nor/=np.maximum(np.linalg.norm(nor,axis=1,keepdims=True),1e-12);faces=np.arange(len(pos)).reshape(-1,3)
    if len(faces)>spec.get('faces',20000):
        with tempfile.TemporaryDirectory() as d:
            faces.astype('<u4').tofile(d+'/index.bin');pos.astype('<f4').tofile(d+'/position.bin')
            np.concatenate([uv,nor],1).astype('<f4').tofile(d+'/extra.bin')
            # The simplifier needs shared vertices, so join identical ones first.
            key=np.concatenate([pos.round(5),uv.round(5),nor.round(2)],1);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True)
            inv.reshape(-1)[faces].astype('<u4').tofile(d+'/index.bin');pos,uv,nor,w=pos[first],uv[first],nor[first],w[first]
            pos.astype('<f4').tofile(d+'/position.bin');np.concatenate([uv,nor],1).astype('<f4').tofile(d+'/extra.bin')
            print('  '+subprocess.run(['node',Path(__file__).with_name('simplify.mjs'),d,str(spec.get('faces',20000))],check=True,capture_output=True,text=True).stdout.strip())
            faces=np.fromfile(d+'/index.bin','<u4').reshape(-1,3).astype(int)
    used,inv=np.unique(faces,return_inverse=True);faces=inv.reshape(-1,3);pos,nor,uv,w=pos[used],nor[used],uv[used],w[used]
    order=w.argsort(1)[:,::-1][:,:4];val=np.take_along_axis(w,order,1);val=np.round(255*val/val.sum(1,keepdims=True)).astype(int);val[:,0]=255-val[:,1:].sum(1)
    save(spec,pos,nor,uv,order,val,faces,[(b,joints[b]) for b in bones],colour,normal,glow)

def quadruped(spec):
    """Fold the author's rig, in its bind pose, into the joints story/wolf-motion.js expects."""
    s=Source(PEOPLE/spec['id']/'hasil'/(spec['id']+'-v01.glb'));print('==',spec['id'])
    skin=s.j['skins'][0];inv=s.read(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    rest={s.j['nodes'][q]['name']:np.linalg.inv(m)[:3,3] for q,m in zip(skin['joints'],inv)}
    part=next(s.parts());prim=s.j['meshes'][0]['primitives'][0]['attributes']
    part['pos'],part['nor']=s.read(prim['POSITION']).astype(float),s.read(prim['NORMAL']).astype(float)
    floor=part['pos'][:,1].min();bones=[]
    find=lambda k:next(v for n,v in rest.items() if n.rsplit('_',1)[0]==k)
    for name,up,at,_ in spec['rig']:bones.append((name,(find(at)-[0,floor,0])*spec['scale']))
    w=np.zeros((len(part['pos']),len(bones)));owner={}
    for q in skin['joints']:
        n=s.j['nodes'][q]['name'].rsplit('_',1)[0]
        owner[q]=next((i for i,r in enumerate(spec['rig']) if any(n==k or n.startswith(k+'.') for k in r[3].split())),0)
    for c in range(4):np.add.at(w,(np.arange(len(w)),[owner[q] for q in part['joints'][:,c]]),part['weights'][:,c])
    part['pos']=(part['pos']-[0,floor,0])*spec['scale'];part['raw']=part['pos'];colour,normal,glow=atlas(s,[part],spec)
    order=w.argsort(1)[:,::-1][:,:4];val=np.take_along_axis(w,order,1);val=np.round(255*val/val.sum(1,keepdims=True)).astype(int);val[:,0]=255-val[:,1:].sum(1)
    PARENT.update({r[0]:r[1] for r in spec['rig']});print({n:p.round(2).tolist() for n,p in bones})
    save(spec,part['pos'],part['nor'],part['uv'],order,val,part['faces'],bones,colour,normal,glow)

def save(spec,pos,nor,uv,ids,weights,faces,bones,colour,normal,glow):
    buf=bytearray();views,acc,images=[],[],[]
    def view(raw):
        views.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(raw)));buf.extend(raw);buf.extend(bytes(-len(buf)%4));return len(views)-1
    def attr(a,kind,typ,**k):
        acc.append(dict(bufferView=view(a.tobytes()),componentType=typ,count=a.size if kind=='SCALAR' else len(a),type=kind,**k));return len(acc)-1
    def picture(a,q,size=None):
        im=Image.fromarray(a)
        if size:im=im.resize(size,Image.LANCZOS)
        out=io.BytesIO();im.save(out,'WEBP',quality=q,method=6);images.append(dict(mimeType='image/webp',bufferView=view(out.getvalue())));return dict(index=len(images)-1),len(out.getvalue())
    step=np.ptp(pos,axis=0).max()/16384
    pos=(np.round(pos/step)*step).astype('<f4');nor=(np.round(nor*128)/128).astype('<f4');uv=(np.round(uv*8192)/8192).astype('<f4')
    a=dict(POSITION=attr(pos,'VEC3',5126,min=pos.min(0).tolist(),max=pos.max(0).tolist()),NORMAL=attr(nor,'VEC3',5126),TEXCOORD_0=attr(uv,'VEC2',5126),
        JOINTS_0=attr(ids.astype('u1'),'VEC4',5121),WEIGHTS_0=attr(weights.astype('u1'),'VEC4',5121,normalized=True))
    index=attr(faces.reshape(-1).astype('<u2' if len(pos)<65536 else '<u4'),'SCALAR',5123 if len(pos)<65536 else 5125)
    names=[b[0] for b in bones];nodes=[dict(name=spec['id'],children=[1,2]),dict(name='Skin',mesh=0,skin=0)]
    for n,p in bones:
        up=spec.get('cape') if n=='Cape' and 'cape' in spec else PARENT.get(n);base=dict(bones).get(up,np.zeros(3))
        nodes.append(dict(name=n,translation=(p-base).tolist()))
        if up:nodes[2+names.index(up)].setdefault('children',[]).append(len(nodes)-1)
    inv=np.tile(np.eye(4,dtype='<f4'),(len(bones),1,1));inv[:,3,:3]=[-p for _,p in bones]
    skin=dict(joints=list(range(2,2+len(bones))),skeleton=2,inverseBindMatrices=attr(inv,'MAT4',5126))
    c,n1=picture(colour if colour[...,3].min()<250 else colour[...,:3],86)
    size=tuple(int(v*spec.get('normalScale',1)) for v in normal.shape[1::-1]);sizes=[n1]
    mat=dict(name='Foe',pbrMetallicRoughness=dict(baseColorTexture=c,metallicFactor=spec.get('metal',.12),roughnessFactor=spec.get('rough',.66)),doubleSided=bool(spec.get('thin')))
    if colour[...,3].min()<250:mat.update(alphaMode='MASK',alphaCutoff=.4)
    if normal[...,:2].std()>2:t,n=picture(normal,78,size);mat['normalTexture']=t;sizes.append(n)
    if glow is not None:t,n=picture(glow,76,(glow.shape[1]//2,glow.shape[0]//2));mat.update(emissiveTexture=t,emissiveFactor=[1,1,1]);sizes.append(n)
    j=dict(asset=dict(version='2.0',generator='scripts/foe-cast/prepare.py'),scene=0,scenes=[dict(nodes=[0])],nodes=nodes,skins=[skin],meshes=[dict(primitives=[dict(attributes=a,indices=index,material=0)])],
        materials=[mat],images=images,textures=[dict(extensions=dict(EXT_texture_webp=dict(source=i))) for i in range(len(images))],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(buf))],
        extensionsUsed=['EXT_texture_webp'],extensionsRequired=['EXT_texture_webp'])
    raw=json.dumps(j,separators=(',',':')).encode();raw+=b' '*(-len(raw)%4)
    out=PEOPLE/spec['id']/'runtime'/(spec['id']+'-v01.glb');out.parent.mkdir(parents=True,exist_ok=True)
    out.write_bytes(struct.pack('<4sIIII',b'glTF',2,len(raw)+len(buf)+28,len(raw),0x4e4f534a)+raw+struct.pack('<II',len(buf),0x004e4942)+buf)
    print('  ',len(faces),'triangles',len(pos),'vertices, textures',sizes,'file',out.stat().st_size)

if __name__=='__main__':
    for spec in MODELS:
        if not sys.argv[1:] or spec['id'] in sys.argv[1:]:(quadruped if 'rig' in spec else humanoid)(spec)
