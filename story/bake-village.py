"""Bake 30 Hz world rotations relative to each library's reference pose."""
import json, runpy, struct, zlib
from pathlib import Path
import numpy as np

lib = runpy.run_path(str(Path(__file__).with_name('bake-blade.py')))
read, work = lib['read'], lib['work']
links = [('pelvis','Hips'), ('spine_03','Spine2'), ('Head','Head')]
for side, label in [('l','Left'), ('r','Right')]:
    links.extend((a+'_'+side, label+b) for a,b in [
        ('upperarm','Arm'), ('lowerarm','ForeArm'), ('hand','Hand'),
        ('thigh','UpLeg'), ('calf','Leg'), ('foot','Foot'), ('clavicle','Shoulder')])

bank = {}
for library, clips in [
    (1, ['Jog_Fwd_Loop','Sprint_Loop','Hit_Chest','Death01','Sword_Idle','Punch_Cross','Sword_Attack']),
    (2, ['Zombie_Idle_Loop','Zombie_Scratch','Sword_Regular_Combo','Sword_Heavy_Combo']),
    (0, ['Great Sword Jump Attack','Great Sword Slash'])]:
    for clip in clips:
        sample = read(work/(f'ual{library}.glb' if library else clip+'.glb'))
        ref = sample('A_TPose' if library else None)[0]
        pose, _, n = sample(clip)
        keys = [pair[0 if library else 1] for pair in links]
        lateral = pose[keys[0]][1][:,0]
        columns = [np.clip(lateral-lateral[0],-.16,.16)]
        for key in keys:
            columns.append((pose[key][0]*ref[key][0][0].inv()).as_quat())
        frames = np.column_stack(columns)
        assert np.isfinite(frames).all()
        bank[clip] = np.rint(frames*32767).astype('<i2').tobytes()

meta = json.dumps({k:len(v)//2 for k,v in bank.items()}).encode()
meta += b' '*(-len(meta)%4)
dest = lib['root']/'assets/characters/village-cast/animations'
dest.mkdir(exist_ok=True)
(dest/'village-motion-v01.bin').write_bytes(zlib.compress(struct.pack('<I',len(meta))+meta+b''.join(bank.values()),9))
