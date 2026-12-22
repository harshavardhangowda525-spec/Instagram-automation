#!/usr/bin/env bash
# Checks that overlay text is never missing from a frame. Jumps between far-apart frames under
# load, which is the case that once dropped the headline and button. scripts/race.sh [bundle]
set -euo pipefail
d=out/race; rm -rf $d
npx remotion render "${1:-video/index.ts}" lights-on $d --frames=20,360,500,30,365,505,40,370,510,50,375,515,60,380,520,384,525,530 --image-format=jpeg --concurrency="${CONC:-2}" --log=error --props='{"samples":8,"scale3d":0.75}'
python3 -I - <<'P'
import subprocess,glob
bad=[];n=0
for f in sorted(glob.glob('out/race/*.jpeg')):
    k=int(f[-9:-5].strip('-'))
    if k<490: continue
    n+=1; v=[]
    for crop in ('900:90:90:330','500:100:290:975'): # headline strip, button strip
        v.append(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'crop={crop},scale=1:1','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout[0])
    if v[0]<45 or v[1]<80: bad.append((k,v))
print(len(bad),'bad of',n,bad)
raise SystemExit(1 if bad or not n else 0)
P
