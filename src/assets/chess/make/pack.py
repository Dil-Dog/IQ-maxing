# ABOUT THIS FILE: turns the large drawings of render.js into small pictures with a thin darker edge. How to run it: pieces.js.
import sys,numpy as np
from PIL import Image,ImageFilter
d,N,S=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);tot=0
EDGE={'w':((14,14,22),.62,1),'b':((226,226,234),.5,.8)} # colour, width in units, strength: white has a dark rim, black a light one, so each stands off the squares of its own tone
TONE={'w':lambda v:255*(.5*(v/255)**1.25+.5*(v/255)**.62)*1.02,'b':lambda v:255*(v/255)**1.35*.95} # white is lifted in its middle tones and keeps its shaded sides; a firm dark rim holds it on pale squares; black a little deeper
for c in 'wb':
  if not __import__('os').path.exists(f'{d}/{c}{(sys.argv[4] if len(sys.argv)>4 else "p")[0]}.rgba'): continue # only one colour was drawn
  for t in (sys.argv[4] if len(sys.argv)>4 else 'pnbrqk'):
    a=np.frombuffer(open(f'{d}/{c}{t}.rgba','rb').read(),np.uint8).reshape(N,N,4).astype(float)
    col,w,k=EDGE[c];r=int(round(w*N/45));m=Image.fromarray(a[...,3].astype(np.uint8))
    big=m
    for _ in range(max(1,r//2)): big=big.filter(ImageFilter.MaxFilter(5 if _%2 else 3)) if r>2 else big.filter(ImageFilter.MaxFilter(3))
    big=np.asarray(big.filter(ImageFilter.GaussianBlur(1))).astype(float)/255
    A=a[...,3:]/255;al=np.maximum(A[...,0],big*k)
    rgb=TONE[c](a[...,:3])*A+np.array(col)*(1-A);pre=np.dstack([rgb*al[...,None],al*255])
    q=N//S;pre=pre.reshape(S,q,S,q,4).mean((1,3));al=pre[...,3:]/255
    out=np.dstack([np.where(al>0,pre[...,:3]/np.maximum(al,1e-4),0),pre[...,3:]]).clip(0,255).round().astype(np.uint8)
    f=f'{d}/{c}{t}.webp';Image.fromarray(out,'RGBA').save(f,quality=82,alpha_quality=90,method=6);tot+=len(open(f,'rb').read())
print('bytes',tot,'base64',tot*4//3)
