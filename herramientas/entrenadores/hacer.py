"""Iconos vanilla propios + hoja de objetos + modelo de jugador con cada skin."""
import json,glob,random,base64,os,openpyxl
from PIL import Image
random.seed(4)
H=lambda c: tuple(int(c[i:i+2],16) for i in(1,3,5))+(255,)
def bloque(c,r=10,borde=None):
    im=Image.new("RGBA",(16,16)); b=H(c)
    for y in range(16):
        for x in range(16):
            d=random.randint(-r,r); im.putpixel((x,y),tuple(max(0,min(255,v+d)) for v in b[:3])+(255,))
            if borde and (x in(0,15) or y in(0,15)): im.putpixel((x,y),H(borde))
    return im
def lana(c):
    im=bloque(c,5); b=H(c)
    for y in range(16):
        for x in range(16):
            if (x+y*3)%8<2 or (x*2-y)%9==0: im.putpixel((x,y),tuple(int(v*.86) for v in b[:3])+(255,))
    return im
def dibujo(t,p):
    im=Image.new("RGBA",(16,16)); L=[l for l in t.strip("\n").split("\n")]; oy=(16-len(L))//2; ox=(16-max(map(len,L)))//2
    for y,l in enumerate(L):
        for x,c in enumerate(l):
            if c in p: im.putpixel((x+ox,y+oy),H(p[c]))
    return im
def vidrio(c,a):
    im=Image.new("RGBA",(16,16),H(c)[:3]+(a,))
    for k in range(16):
        for q in((k,0),(k,15),(0,k),(15,k)): im.putpixel(q,H(c))
    for q in((3,3),(4,2),(2,4),(11,12),(12,11),(12,12)): im.putpixel(q,(255,255,255,230))
    return im
G="""
   oooo
  oaabbo
 oaabbbbo
oaabbbbbbo
oabbbbbbco
obbbbbbbco
obbbbbbcco
 obbbbcco
  obccco
   oooo
"""
V={"stone":bloque("#808080",9),"sand":bloque("#dccf9e",8),"pink_wool":lana("#ee90b0"),"blue_wool":lana("#3c46a8"),"green_wool":lana("#5c7a1e"),"red_wool":lana("#a62a22"),
"stripped_oak_log":bloque("#b1905a",7),"emerald_block":bloque("#2ec45c",16,"#7cf0a0"),"glass":vidrio("#cfe8ee",50),"tinted_glass":vidrio("#3a3044",190),
"ender_pearl":dibujo(G,dict(o="#0b3b34",a="#8df2dc",b="#2a9d86",c="#156a5b")),"magma_cream":dibujo(G,dict(o="#6b2a08",a="#ffe27a",b="#e07a1c",c="#8f9a2c")),
"coal":dibujo("""
    ooo
  oobbboo
 obbabbbbo
obabbbbbco
obbbbcbbbo
obbbbbbcco
 occbbbco
  ooccco
    ooo
""",dict(o="#0d0d0d",a="#5a5a5a",b="#2c2c2c",c="#1a1a1a")),
"gold_ingot":dibujo("""
       ooo
    ooabbo
 ooaabbbbo
oaabbbbbco
obbbbbcco
obbbcco
occoo
 oo
""",dict(o="#7a4a08",a="#fff6a8",b="#fad64a",c="#d8921c")),
"fermented_spider_eye":dibujo("""
   ooooo
  obbbabo
 obbaabbbo
obbaoobabbo
obbaooabbco
obbbaabbco
 obbbbbco
  ooocco
   gg oo
  gg
""",dict(o="#4a0f1c",a="#e8a0a0",b="#a8364a",c="#74202f",g="#7d9a3a")),
"arrow":dibujo("""
         www
        wwww
       ssww
      ss
     ss
    ss
 f ss
fffs
 fff
 ff
""",dict(w="#d8d8d8",s="#8a6236",f="#f2f2f2")),
"seagrass":dibujo("""
 a     a
 a  a  ab
 ab a ab
  ab ab b
a ab ab b
ab ababb
 ababab
 abbabb
  abab
  bbbb
""",dict(a="#4aa52c",b="#2c7a1c")),
"bone":dibujo("""
        ww
       wwww
       wwwo
      wwoo
     wwo
    wwo
  wwwo
 wwwwo
  wwo
  ww
""",dict(w="#f2efdc",o="#b9b598"))}
wb=openpyxl.load_workbook("/root/wiki/sitio/excel/Datos wiki Boostedmon.xlsx",read_only=True)
O=[(a,b) for a,b in wb["Objetos"].iter_rows(min_row=2,values_only=True) if a]
ix={}; n=0; ims=[]
for nm,i in O:
    a,k=i.split(":"); f=f"/root/wiki/entre/obj/{a}__{k}.png"
    if os.path.exists(f): im=Image.open(f).convert("RGBA")
    elif a=="minecraft": im=V[k]
    else: continue
    ix[i]=len(ims); ims.append(im)
C=16; sh=Image.new("RGBA",(C*16,-(-len(ims)//C)*16))
for j,im in enumerate(ims): sh.paste(im,(j%C*16,j//C*16))
sh.save("/root/wiki/sitio/web/img/objetos.png"); print(len(ims),sh.size)
sh.resize((sh.width*4,sh.height*4),0).save("/root/wiki/entre/ver_obj.png")
json.dump({"col":C,"fil":sh.height//16,"ix":ix},open("/root/wiki/sitio/web/img/objetos.json","w"))
# jugador
def caja(o,s,u,i=0): 
    c=dict(o=o,s=s,u=u); 
    if i: c["i"]=i
    return c
def M():
    return dict(w=64,h=64,l=6,b=[dict(n="raiz",q=-1,v=[0,0,0]),
    dict(n="cuerpo",q=0,v=[0,24,0],c=[caja([-4,12,-2],[8,12,4],[16,16]),caja([-4,12,-2],[8,12,4],[16,32],.25)],a=dict(r=["math.sin(q.anim_time*60)*0.8",0,0])),
    dict(n="cabeza",q=1,v=[0,24,0],c=[caja([-4,24,-4],[8,8,8],[0,0]),caja([-4,24,-4],[8,8,8],[32,0],.5)],a=dict(r=["2+math.sin(q.anim_time*60+40)*1.5","-10+math.sin(q.anim_time*60)*5",0])),
    dict(n="brazod",q=1,v=[-5,22,0],c=[caja([-8,12,-2],[4,12,4],[40,16]),caja([-8,12,-2],[4,12,4],[40,32],.25)],a=dict(r=["-14+math.sin(q.anim_time*60)*4",0,"6+math.sin(q.anim_time*60+90)*2"])),
    dict(n="brazoi",q=1,v=[5,22,0],c=[caja([4,12,-2],[4,12,4],[32,48]),caja([4,12,-2],[4,12,4],[48,48],.25)],a=dict(r=["12-math.sin(q.anim_time*60)*4",0,"-6-math.sin(q.anim_time*60+90)*2"])),
    dict(n="piernad",q=0,v=[-1.9,12,0],r=[4,0,2],c=[caja([-3.9,0,-2],[4,12,4],[0,16]),caja([-3.9,0,-2],[4,12,4],[0,32],.25)]),
    dict(n="piernai",q=0,v=[1.9,12,0],r=[-6,0,-2],c=[caja([-.1,0,-2],[4,12,4],[16,48]),caja([-.1,0,-2],[4,12,4],[0,48],.25)])],f=[0,16.2,0,.0535])
out={}
for f in sorted(glob.glob("/root/wiki/entre/skin/*.png")):
    k=os.path.basename(f)[:-4]; im=Image.open(f).convert("RGBA"); im.save("/tmp/s.png"); out[k]=[M(),"data:image/png;base64,"+base64.b64encode(open("/tmp/s.png","rb").read()).decode()]
json.dump(out,open("/root/wiki/sitio/web/modelos/entrenadores.json","w"),separators=(",",":"))
