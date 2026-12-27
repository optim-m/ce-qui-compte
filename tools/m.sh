#!/bin/bash
# planche : tools/m.sh colonnes état…
cd "$(dirname "$0")/.."; SP="${TMPDIR:-/tmp}/planche"; n=$1; shift; rm -rf $SP; timeout 110 node tools/shot.js $SP "$@"
python3 - $SP $n <<'P'
import sys,glob,os
from PIL import Image
d,n=sys.argv[1],int(sys.argv[2]);f=sorted(glob.glob(d+'/*.png'),key=os.path.basename);im=[Image.open(x) for x in f];w,h=im[0].size
r=(len(im)+n-1)//n;o=Image.new('RGB',(w*n,h*r))
for k,i in enumerate(im):o.paste(i,((k%n)*w,(k//n)*h))
o.save(d+'/m.jpg',quality=88);print(' '.join(os.path.basename(x)[:-4] for x in f))
P
