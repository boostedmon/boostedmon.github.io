"""Logo de Boostedmon en pixel art: un cohete con cuerpo de bola y, en la ventanilla, la Boost Ball:
una bola propia con la flecha de subir de liga. Escribe logo.svg (cabecera), favicon.svg y favicon.png.
Se dibuja la mitad izquierda, se espeja y se añaden los detalles que no son simétricos."""
from PIL import Image
import sys,pathlib
P=dict(v="#2e2a38",l="#6d6780",k="#17141f",y="#ffc62e",o="#170d1c",c="#ff6a5c",C="#ffb09f",d="#cf3d47",g="#ffd27a",G="#d9953a",t="#35b8b0",u="#7fe3d6",T="#1b7f86",s="#ffd9b0",e="#33203a",m="#8c3345",h="#7a4a34",f="#fff1a8",F="#ffb13d",R="#ff6b2e",w="#7fc4ff")
GR="""
..........o
.........oc
........occ
.......oocc
.....oocccc
....occcccc
...occccooo
..occcoogvv
..occoggvvv
..occogvvvy
..occogvvyy
..oggogvyyv
..oggogvyvv
..oggogvvvv
..ottoggvvv
.oottoogggg
oddottooooo
oddootttttt
oddo.oottttt
odo...ooooo
oo....RRFff
.......RFff
........RFf
.........RF
"""
GR=[r[:11] for r in GR.split()]
CH="""
.......o
......oc
.....occ
...ooccc
..occcoo
.occcogg
.occogvv
.occovvy
.oggovyy
.oggoyyv
.ottogvv
oottoogg
odotttoo
odootttt
oo.RoFFf
....RRFf
""".split()
def arma(H,luz=True):
    w=len(H[0])
    for r in H: assert len(r)==w,(r,len(r),w)
    g=[list(r+r[::-1]) for r in H]
    for r in g:
        for ch,l,k in(("c","C","d"),("t","u","T")):
            q=[x for x,v in enumerate(r) if v==ch]
            if q: r[q[0]]=l; r[q[-1]]=k
    return g
def pon(g,x,y,t):
    for j,l in enumerate(t.split("/")):
        for i,v in enumerate(l):
            if v!=".": g[y+j][x+i]=v
def trazos(g):
    c={}
    for y,r in enumerate(g):
        x=0
        while x<len(r):
            n=1
            while x+n<len(r) and r[x+n]==r[x]: n+=1
            if r[x]!=".": c.setdefault(r[x],[]).append(f"M{x} {y}h{n}v1h-{n}z")
            x+=n
    return "".join(f'<path fill="{P[k]}" d="{"".join(d)}"/>' for k,d in c.items())
def png(g,k):
    im=Image.new("RGBA",(len(g[0]),len(g)))
    for y,r in enumerate(g):
        for x,v in enumerate(r):
            if v!=".": im.putpixel((x,y),tuple(int(P[v][i:i+2],16) for i in(1,3,5))+(255,))
    return im.resize((im.width*k,im.height*k),0)
gr,ch=arma(GR),arma(CH)
pon(gr,9,7,"l"); pon(gr,8,8,"ll"); pon(gr,7,9,"l"); pon(gr,14,11,"k/k/k"); pon(gr,12,14,"kk"); pon(ch,6,6,"l"); pon(ch,5,7,"l"); pon(ch,9,10,"k")
if __name__=="__main__":
    W=pathlib.Path(__file__).resolve().parents[2]/"web"/"img" if len(sys.argv)<2 else pathlib.Path(sys.argv[1])
    cuerpo=[r[:] for r in gr]; fuego=[["."]*22 for _ in gr]
    for y,r in enumerate(gr):
        for x,v in enumerate(r):
            if v in "fFR": fuego[y][x]=v; cuerpo[y][x]="."
    # el de la cabecera va dentro de index.html (LOGO), con grupos para animarlo
    dentro=f'<g class="nave">{trazos(cuerpo)}<g class="fuego">{trazos(fuego)}</g></g>'
    logo=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 24" shape-rendering="crispEdges">{dentro}</svg>'
    fav=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">{trazos(ch)}</svg>'
    (W/"logo.svg").write_text(logo); (W/"favicon.svg").write_text(fav)
    ic=Image.new("RGB",(180,180),"#1b3a41"); p=png(ch,9); ic.paste(p,(18,18),p); ic.save(W/"icono-180.png")
    png(gr,20).save(W/"logo.png")
