from PIL import Image; import openpyxl,json
wb=openpyxl.load_workbook("/root/wiki/sitio/excel/Datos wiki Boostedmon.xlsx",read_only=True)
K=[r[1] for r in wb["Entrenadores"].iter_rows(min_row=2,values_only=True) if r[1]]; S=384
sh=Image.new("RGBA",(S*6,S*-(-len(K)*2//6)))
for j,k in enumerate(K):
    for q in(0,1): sh.paste(Image.open(f"/root/wiki/entre/f_{k}_{q}.png"),((j*2+q)%6*S,(j*2+q)//6*S))
sh.save("/root/wiki/sitio/web/img/entrenadores.webp",quality=86,method=6)
json.dump(K,open("/root/wiki/sitio/web/img/entrenadores.json","w"))
