import json,re,base64,io
from PIL import Image
import openpyxl
ents=json.load(open("src/ents.json"));fits=json.load(open("fits.json"))
L=list(ents);N=8;S=224;idx={}
import sys
desde=int(sys.argv[1]) if len(sys.argv)>1 else 0  # solo rehacer a partir de este índice...
hasta=int(sys.argv[2])+1 if len(sys.argv)>2 else len(L)  # ...y hasta este
for a in range(desde//(N*N)*N*N,hasta,N*N):
    W=Image.new("RGBA",(N*S,N*S))
    for j,s in enumerate(L[a:a+N*N]):
        W.paste(Image.open(f"fotos/{s}.png").resize((S,S),Image.LANCZOS),(j%N*S,j//N*S)); idx[s]=a+j
    W.save(f"sitio/web/img/fotos-{a//(N*N)}.webp",quality=86,method=6,alpha_quality=90)
#json.dump(idx,open("sitio/web/img/indice.json","w"))
B=12
for a in range(desde//B*B,hasta,B):
    o={}
    for s in L[a:a+B]:
        m,t=ents[s];M=json.load(open(f"src/m/{m}.json"));M["f"]=fits[s]
        im=Image.open(f"src/t/{t}.png"); b=io.BytesIO()
        if im.size[0]>1024: im=im.resize((im.size[0]//2,im.size[1]//2),0)
        try: im.save(b,"WEBP",lossless=True,quality=100,method=6,exact=True)
        except Exception: im.save(b,"PNG",optimize=True)
        o[s]=[M,"data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode()]
    json.dump(o,open(f"sitio/web/modelos/{a//B}.json","w"),separators=(",",":"))

import numpy as np
SM={"kingler","flapple","appletun","centiskorch","hatterene","grimmsnarl"}  # sin modelo Gigamax en el modpack
o={}
for i,s in enumerate(L):
    a=np.asarray(Image.open(f"fotos/{s}.png"))[...,3]>40; f=np.where(a.sum(1)>2)[0]; o[s]=[i,round(float(255-f[-1])/256,3) if len(f) else 0]+([1] if s.endswith("-gmax") and s[:-5] in SM else [])
json.dump(o,open("sitio/web/img/indice.json","w"))
