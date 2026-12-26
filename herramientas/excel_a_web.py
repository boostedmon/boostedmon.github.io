#!/usr/bin/env python3
"""Lee los dos Excel de excel/ y escribe los datos de la web en web/datos/.
Uso:  python3 herramientas/excel_a_web.py      (necesita: pip install openpyxl)

- Reajuste pokémon.xlsx manda en stats, rol, tipos y habilidades de sus Pokémon.
- Datos wiki Boostedmon.xlsx manda en todo lo demás."""
import json, re, sys, unicodedata, collections, pathlib, openpyxl
R = pathlib.Path(__file__).resolve().parent.parent
EX, OUT = R / "excel", R / "web" / "datos"
OUT.mkdir(parents=True, exist_ok=True)
nz = lambda s: re.sub("[^a-z0-9]", "", unicodedata.normalize("NFD", str(s or "").lower()).encode("ascii", "ignore").decode())
avisos = []

def hojas(nombre):
    f = [p for p in EX.glob("*.xlsx") if nz(p.stem).startswith(nz(nombre))]
    if not f: sys.exit(f"Falta el Excel «{nombre}» en {EX}")
    if len(f) > 1: sys.exit(f"Hay {len(f)} Excel que empiezan por «{nombre}» en {EX}: {', '.join(p.name for p in f)}. Deja solo el bueno")
    return openpyxl.load_workbook(f[0])
def tabla(wb, hoja):
    it = wb[hoja].iter_rows(values_only=True); h = [str(c) for c in next(it)]
    return [dict(zip(h, r)) for r in it if r[0] is not None]

# --- Reajuste: las fórmulas se guardan sin resultado, así que se calculan aquí (sumas y restas de celdas)
def valor(ws, v, n=0):
    if not (isinstance(v, str) and v.startswith("=")): return v
    if n > 20: return None
    t = 0
    for signo, x in re.findall(r"([+-]?)\s*(\$?[A-Z]{1,3}\$?\d+|\d+(?:\.\d+)?)", v[1:]):
        y = valor(ws, ws[x.replace("$", "")].value, n + 1) if x.lstrip("$")[0].isalpha() else float(x)
        t += (-1 if signo == "-" else 1) * (y or 0)
    return int(t) if t == int(t) else t

datos = hojas("Datos wiki")
rea = {}
wb = hojas("Reajuste")
for ws in wb.worksheets[:10]:
    filas = [(i, r) for i, r in enumerate(ws.iter_rows(min_row=2, values_only=True), 2) if len(r) > 26 and r[1]]
    tot = collections.Counter(str(r[1]).strip() for _, r in filas); k = collections.Counter()
    for i, r in filas:
        n = str(r[1]).strip(); k[n] += 1
        rea[(ws.title, n + (f" #{k[n]}" if tot[n] > 1 else ""))] = dict(rol=r[2], st=[valor(ws, c) for c in r[17:23]], ty=[r[25], r[26]], ab=list(r[10:13]))

# --- habilidades y ataques
AB, abk = [], {}
for a in tabla(datos, "Habilidades"):
    AB.append(dict(i=a["ID"], k=a["Clave"], nm=a["Nombre"], en=a["Inglés"], d=a["Cómo funciona"], j=a["Descripción del juego"], e=a["Estado"], o=a["Antes"]))
    for x in (a["Nombre"], a["Inglés"], a["Clave"]): abk.setdefault(nz(x), a["Clave"])
# formas de escribir algunas habilidades en el Reajuste
for a, b in {"Absorbe Electricidad": "voltabsorb", "Analítico": "analytic", "Cambio de Color": "colorchange", "Electricidad Estática": "static", "Escudo Sombrío": "shadowshield", "Fuerza Mental": "innerfocus", "Fuerza Neuroléctrica": "neuroforce", "Termoconversión": "thermalexchange"}.items(): abk.setdefault(nz(a), b)
MV, mvi = [], {}
for m in tabla(datos, "Ataques"):
    pre = m["Precisión"]
    MV.append(dict(i=m["ID"], k=m["Clave"], nm=m["Nombre"], en=m["Inglés"], t=m["Tipo"], c=m["Clase"], p=m["Potencia"], a=None if pre in ("—", None) else pre, pp=m["PP"], pr=m["Prioridad"], ob=m["Objetivo"], et=m["Etiquetas"], d=m["Descripción"], ef=m["Efecto con números"], e=m["Estado"], ch=m["Qué cambia"], ing=m["Detalle de Showdown (inglés)"], n=m["Pokémon que lo aprenden"]))
for m in MV:  # Dinamax y Gigamax: la potencia 10 del juego es de relleno, depende del ataque del que salen
    if m["k"].startswith(("gmax", "max")) and m["k"] not in ("maxguard",): m["mx"] = 1; m["p"] = None if m["p"] == 10 else m["p"]
# movimientos Z: los de tipo sacan la potencia del ataque original (el 1 del juego es de relleno)
CZ = []; mvn = {nz(m["nm"]): m for m in MV}
for z in tabla(datos, "Cristales Z"):
    m = mvn.get(nz(z["Ataque Z"])); b = mvn.get(nz(z["Ataque necesario"]))
    if not m or not (b or str(z["Ataque necesario"]).startswith("Cualquiera")): avisos.append(f"Cristales Z, {z['Cristal']}: ataque sin reconocer"); continue
    m["zc"] = [z["Cristal"], b["k"] if b else None]
    if b: CZ.append((z["Cristal"], m["k"], b["k"], [x.strip() for x in str(z["Pokémon"]).split(";")]))
    else: m["mx"] = 1; m["p"] = None
for j, m in sorted(enumerate(MV), key=lambda x: -(x[1].pop("n") or 0)): mvi.setdefault(nz(m["nm"]), j)

# --- Pokémon
# formas del server que no son otra forma: el mismo Zygarde con Agrupamiento
OCULTAS = {"zygarde-10-c", "zygarde-50-c"}
P = [p for p in tabla(datos, "Pokemon") if p["Clave web"] not in OCULTAS]; ids = {p["ID"]: p["Clave web"] for p in P}; nom = {p["Nombre"]: p["Clave web"] for p in P}
KS = ["PS", "Ataque", "Defensa", "At. Esp.", "Def. Esp.", "Velocidad"]
veces = collections.Counter((p["Stats y rol mandan en"], p["Nombre en Reajuste"]) for p in P)
salen = set(); PK = []
for p in P:
    b = [p[k] for k in KS]; ty = [p["Tipo 1"], p["Tipo 2"]]; rol = p["Rol"]; hh = [p["Habilidad 1"], p["Habilidad 2"], p["Habilidad oculta"]]
    hoja = str(p["Stats y rol mandan en"])
    if hoja.startswith("Reajuste: "):
        x = rea.get((hoja[10:], p["Nombre en Reajuste"]))
        if not x: avisos.append(f"{p['Nombre']}: no encuentro «{p['Nombre en Reajuste']}» en {hoja[10:]}; uso los datos copiados")
        else:
            if all(isinstance(v, (int, float)) for v in x["st"]): b = x["st"]
            else: avisos.append(f"{p['Nombre']}: stats incompletos en {hoja[10:]}")
            rol = x["rol"] or rol
            if veces[(p["Stats y rol mandan en"], p["Nombre en Reajuste"])] == 1:
                if x["ty"][0]: ty = x["ty"]
                h2 = [h if h and nz(h) else None for h in x["ab"]]; mal = [h for h in h2 if h and nz(h) not in abk]
                if mal: avisos.append(f"{p['Nombre']}: habilidad sin reconocer {mal}")
                elif any(h2): hh = h2
    h = [abk.get(nz(x)) if x else None for x in hh]
    if h[2] in h[:2]: h[2] = None
    if h[1] == h[0]: h[1] = None
    s = p["Clave web"]; base = s if p["ID"] < 2000 or (p["ID"] > 90000 and p["Nº Pokédex"] > 2000) else next(q["Clave web"] for q in P if q["Nº Pokédex"] == p["Nº Pokédex"])
    q = dict(i=p["ID"], s=s, n=p["Nº Pokédex"], nm=p["Nombre"], r=p["Región"], t=[t for t in ty if t], rol=rol, b=b, h=h, f=base)
    o = [p[k + " original"] for k in KS]
    if all(v is not None for v in o) and o != b: q["o"] = o
    if p["Gigamax"]: q["g"] = 1
    if p["Sale salvaje"] == "Sí": q["w"] = 1
    if p["Evoluciona de"]: q["ev"] = [nom[x] for x in p["Evoluciona de"].split("; ") if x in nom]; q["co"] = p["Cómo evoluciona"]
    if ids[p["Movepool (ID)"]] != s: q["mp"] = ids[p["Movepool (ID)"]]
    if p["Formas iguales"]: q["al"] = p["Formas iguales"]
    PK.append(q)
fotos = R / "web" / "img" / "indice.json"
if fotos.exists():
    orden = json.loads(fotos.read_text()); 
    for q in PK:
        if q["s"] in orden: q["x"], q["y"] = orden[q["s"]][:2]  # sitio en la hoja de fotos y hueco bajo los pies
        else: avisos.append(f"{q['nm']}: sin imagen")

# las formas Gigamax copian stats, rol, tipos y habilidades del Pokémon del que salen
por = {q["s"]: q for q in PK}; giga = {m["nm"]: m["k"] for m in MV if m["k"].startswith("gmax")}
for p, q in zip(P, PK):
    if p["Gigamax"] != "Forma": continue
    de = por[ids[p["Movepool (ID)"]]]
    for k in ("b", "o", "rol", "t", "h"):
        if k in de: q[k] = de[k]
    q.pop("g", None); q["gm"] = 1
    at = p.get("Ataque Gigamax") or next((z.get("Ataque Gigamax") for z in P if z["Gigamax"] == "Forma" and z["Nº Pokédex"] == p["Nº Pokédex"] and z.get("Ataque Gigamax")), None)
    if at in giga: q["mg"] = giga[at]
    if fotos.exists() and len(orden.get(q["s"], [])) > 2: q["sm"] = 1  # el modpack no trae modelo Gigamax

for cri, mz, mb, quien in CZ:
    for n in quien:
        if n in nom: por[nom[n]].setdefault("z", []).append([cri, mz, mb])
        else: avisos.append(f"Cristales Z, {cri}: no encuentro el Pokémon «{n}»")

# variantes que en la Pokédex salen como una sola forma: representante -> (nombre del grupo, {variante: nombre corto})
GRUPOS = {
    "pikachu-rock-star": ("Pikachu disfraz", {"pikachu-cosplay": "Coqueta", "pikachu-rock-star": "Roquera", "pikachu-pop-star": "Superstar", "pikachu-belle": "Aristócrata", "pikachu-phd": "Erudita", "pikachu-libre": "Enmascarada"}),
    "pikachu-rock-star-gmax": ("Pikachu disfraz Gigamax", {f"pikachu-{k}-gmax": v for k, v in (("cosplay", "Coqueta"), ("rock-star", "Roquera"), ("pop-star", "Superstar"), ("belle", "Aristócrata"), ("phd", "Erudita"), ("libre", "Enmascarada"))}),
}
for rep, (grupo, var) in GRUPOS.items():
    for s, corto in var.items():
        if s in por: por[s].update(gr=rep, gn=grupo, va=corto, nm="Pikachu " + corto + (" Gigamax" if rep.endswith("-gmax") else ""))
for s, n in {"pikachu-starter": "Pikachu Let's Go", "pikachu-partner": "Pikachu con gorra"}.items():
    if s in por: por[s]["nm"] = n
# Orden de las formas (el de Mario): base, su Gigamax, sus megas o transformaciones y, después, cada
# forma alterna seguida de su Gigamax, sus megas y sus transformaciones.
# Sale solo; aquí van las familias en las que el nombre no basta para saber qué va con qué.
DZ_ = ["cosplay", "rock-star", "pop-star", "belle", "phd", "libre"]
TIPOS_ = "fighting flying poison ground rock bug ghost steel fire water grass electric psychic ice dragon dark fairy".split()
ORDEN = {
    "pikachu": ["", "gmax", *DZ_, *(d + "-gmax" for d in DZ_), "partner", "starter"],
    "mewtwo": ["", "mega-x", "mega-y", "armored", "mega-ax", "mega-ay", "shadow", "mega-sx", "mega-sy", "shadow-armored", "mega-sax", "mega-say"],
    "greninja": ["", "mega", "bond", "ash"],
    "floette": ["", "eternal", "mega", "ange"],
    "zygarde": ["core", "10", "", "complete", "mega"],
    "darmanitan": ["", "zen", "galar", "galar-zen"],
    "dialga": ["", "origin", "primal"],
    "necrozma": ["", "dusk-mane", "dawn-wings", "ultra"],
    "ogerpon": ["", "teal-tera", "wellspring", "wellspring-tera", "hearthflame", "hearthflame-tera", "cornerstone", "cornerstone-tera"],
    "terapagos": ["", "terastal", "stellar"],
    "castform": ["", "sunny", "rainy", "snowy"],
    "rotom": ["", "heat", "wash", "frost", "fan", "mow"],
    "kyurem": ["", "white", "black"],
    "lycanroc": ["", "midnight", "dusk"],
    "tauros": ["", "paldea-combat", "paldea-blaze", "paldea-aqua"],
    "oricorio": ["", "pom-pom", "pa-u", "sensu"],
    "pumpkaboo": ["", "small", "large", "super"],
    "gourgeist": ["", "small", "large", "super"],
    "arceus": ["", *TIPOS_],
    "silvally": ["", *TIPOS_],
}
familia = {}
for q in PK: familia.setdefault(q["f"], []).append(q)
def paso(x):  # 1 Gigamax, 2 megas y regresiones primigenias, 0 lo demás
    return 1 if re.search(r"(^|-)gmax$", x) else 2 if re.search(r"(^|-)(mega|primal)(-|$)", x) else 0
for f, v in familia.items():
    if len(v) < 2: continue
    suf = {q["s"]: q["s"][len(f):].strip("-") for q in v}; dado = ORDEN.get(f)
    if dado:
        for x in sorted(set(suf.values()) - set(dado)): avisos.append(f"{f}: la forma «{x}» no está en ORDEN y sale la última")
        clave = lambda q: (dado.index(suf[q["s"]]) if suf[q["s"]] in dado else 99, q["i"])
    else:
        alternas = sorted((q for q in v if suf[q["s"]] and not paso(suf[q["s"]])), key=lambda q: q["i"])
        def clave(q):
            x = suf[q["s"]]; de = next((n for n, a in enumerate(alternas, 1) if x == suf[a["s"]] or x.startswith(suf[a["s"]] + "-")), 0)
            return de, paso(x), q["i"]
    for j, q in enumerate(sorted(v, key=clave), 1): q["or"] = j
if "zygarde" in por: por["zygarde"]["nm"] = "Zygarde (50%)"

# una preevolución con más total que su evolución suele ser un error de copia en el server
for q in PK:
    for e in q.get("ev", []):
        if e in por and sum(por[e]["b"]) >= sum(q["b"]) + 10: avisos.append(f"{por[e]['nm']} tiene más total ({sum(por[e]['b'])}) que su evolución, {q['nm']} ({sum(q['b'])})")

# --- movepools y apariciones
LN = {}
for m in tabla(datos, "Movepool"):
    e = {}
    niv = []
    for x in filter(None, re.split(r",\s+(?=\d+:)", m["Por nivel (nivel: ataque)"] or "")):
        l, n = x.split(":", 1)
        if nz(n) in mvi: niv.append([int(l), mvi[nz(n)]])
        else: avisos.append(f"{m['Nombre']}: ataque sin reconocer «{n.strip()}»")
    if niv: e["n"] = niv
    for c, k in (("MT", "m"), ("Huevo", "h"), ("Tutor", "t"), ("Legado", "l"), ("Especial", "e")):
        z = []
        for n in filter(None, re.split(r",\s+", m[c] or "")):
            if nz(n) in mvi: z.append(mvi[nz(n)])
            else: avisos.append(f"{m['Nombre']}: ataque sin reconocer «{n}»")
        if z: e[k] = z
    if m["ID"] in ids: LN[ids[m["ID"]]] = e
for q in PK:
    for cri, mz, mb in q.get("z", []):
        l = LN.get(q.get("mp") or q["s"], {}); j = next(i for i, m in enumerate(MV) if m["k"] == mb)
        if not any(j in l.get(k, []) for k in "mhtle") and j not in [x[1] for x in l.get("n", [])]: avisos.append(f"{q['nm']}: puede usar {cri}, pero su movepool no tiene el ataque necesario")
# ataque propio de cada Pikachu disfraz: el de la columna «Especial» de su movepool
todos = lambda l: {x[1] for x in l.get("n", [])} | {j for k in "mhtl" for j in l.get(k, [])}  # los «Especial» de otros Pikachu no cuentan: no se pueden enseñar jugando
DZ = [s for s in GRUPOS["pikachu-rock-star"][1] if s in por]
for s in DZ:
    j = (LN.get(s, {}).get("e") or [None])[0]; otros = [k for k in LN if k.startswith("pikachu") and k != s and j in todos(LN[k])]
    if j is None or j in [x[1] for x in LN[s].get("n", [])]: por[s]["xm"] = [""]  # sin ataque propio
    else: por[s]["xm"] = [MV[j]["k"], len(otros)]
SP = collections.defaultdict(list)
for a in tabla(datos, "Donde aparece"):
    if a["ID"] in ids: SP[ids[a["ID"]]].append([a["Rareza"], str(a["Nivel"] or ""), a["Medio"], a["Biomas"], a["Estructura"], a["Condiciones"]])

# --- líderes de gimnasio, Liga y rivales del Frente Batalla
NTS = "Neutra Firme Huraña Pícara Audaz Osada Agitada Floja Plácida Modesta Afable Alocada Mansa Serena Amable Cauta Grosera Miedosa Activa Alegre Ingenua".split()
oid = {o["Nombre"]: o["ID en el juego"] for o in tabla(datos, "Objetos")}
fob = R / "web" / "img" / "objetos.json"; hob = json.loads(fob.read_text())["ix"] if fob.exists() else {}
fen = R / "web" / "img" / "entrenadores.json"; hen = json.loads(fen.read_text()) if fen.exists() else []
def sabe(s, j, visto=()):  # el ataque está en su movepool o en el de sus preevoluciones
    q = por[s]; l = LN.get(q.get("mp") or s, {})
    return j in [x[1] for x in l.get("n", [])] or any(j in l.get(k, []) for k in "mhtle") or any(e not in visto and sabe(e, j, (*visto, s)) for e in q.get("ev", []))
def ivs(t):  # los seis IVs si alguno no es 31: «0 Velocidad»
    if not t: return None
    v = [31] * 6
    for n, k in re.findall(r"(\d+) ([^,]+)", t): v[KS.index(k.strip())] = int(n)
    return v
EQ = collections.defaultdict(list)
for m in tabla(datos, "Equipos"):
    s = ids.get(m["ID Pokémon"]); quien = f"{m['Entrenador']}, {m['Pokémon']}"
    if not s: avisos.append(f"{quien}: no encuentro ese Pokémon"); continue
    ev = [0] * 6
    for n, k in re.findall(r"(\d+) ([^,]+)", m["EVs"] or ""): ev[KS.index(k.strip())] = int(n)
    mvs = []
    for n in (m[f"Ataque {i}"] for i in range(1, 5)):
        if not n: continue
        j = mvi.get(nz(n))
        if j is None: avisos.append(f"{quien}: ataque sin reconocer «{n}»"); continue
        mvs.append(j)
        if not sabe(s, j): avisos.append(f"{quien}: su movepool no tiene {n}")
    ab = abk.get(nz(m["Habilidad"]))
    if ab not in por[s]["h"]: avisos.append(f"{quien}: {m['Habilidad']} no es una de sus habilidades")
    EQ[m["Entrenador (clave)"]].append({k: v for k, v in dict(s=s, l=m["Nivel"], g={"Macho": "m", "Hembra": "h"}.get(m["Sexo"]), na=NTS.index(m["Naturaleza"]), h=ab, o=m["Objeto"], m=mvs, ev=ev, me=m["Mecánica"], a=nom.get(m["Se transforma en"]), iv=ivs(m.get("IVs que no son 31")), v=m.get("Variante")).items() if v is not None})
EN = []
for e in tabla(datos, "Entrenadores"):
    re_ = [[None if c == "-" else c for c in f.split(" | ")] for f in (e["Receta de la llave"] or "").split(" / ") if f]
    EN.append(dict(i=e["ID"], k=e["Clave web"], nm=e["Nombre"], en=e["Nombre en el juego"], r=e["Región"], g=e["Grupo"], ti=e["Título"], t=e["Tipo"], co=e["Combate"], me=e["Medicinas"], si=e["Sitio"], bi=e["Bioma"], di=e["Dimensión"], ll=e["Llave del mapa"], ms=e["Mesa del mapa"], mf=e["La mesa se fabrica con"], re=re_, md=e["Medalla"], pr=(e["Premios"] or "").split("\n") if e["Premios"] else None, an=e["Hay que ganar antes a"], un=1 if e["Solo una victoria"] == "Sí" else None, fr=e.get("Frase"), im=e.get("Imagen propia"), x=hen.index(e["Clave web"]) if e["Clave web"] in hen else None, eq=EQ[e["Clave web"]]))
(OUT / "entrenadores.json").write_text(json.dumps(dict(e=[{k: v for k, v in x.items() if v is not None} for x in EN], o={n: hob[i] for n, i in oid.items() if i in hob}), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

# --- leyenda de roles: definición, uso y ejemplos de la hoja Leyenda del Reajuste; el detalle, de la hoja Roles
ley = {}
for r in wb["Leyenda"].iter_rows(min_row=3, values_only=True):
    if r[0]: ley[str(r[0]).strip()] = dict(d=r[1], u=r[9] if len(r) > 9 else None, ej=[x.strip() for x in str(r[10] or "").split(",") if x.strip()] if len(r) > 10 else [])
pnz = {nz(p["nm"]): p["s"] for p in PK}; RL, RP = [], []
tiene = lambda p, n: re.search(rf"(^|[ /]){n}( ?/|$)", p.get("rol") or "")
for x in tabla(datos, "Roles"):
    n = x["Nombre"]
    if x["Clase"] == "Pieza": RP.append({k: v for k, v in dict(nm=n, d=x["Qué es o cómo se juega"], ha=[h.strip() for h in (x.get("Habilidades que lo aprovechan") or "").split(";") if h.strip()]).items() if v}); continue
    l = ley.get(n, {}); ej = [pnz[nz(e)] for e in l.get("ej", []) if nz(e) in pnz and tiene(por[pnz[nz(e)]], n)]
    if not l: avisos.append(f"Rol {n}: no está en la hoja Leyenda del Reajuste")
    RL.append(dict(nm=n, d=l.get("d"), u=l.get("u"), ej=ej, j=x["Qué es o cómo se juega"], n=x["Qué necesita"], ob=[o.strip() for o in (x["Objetos que le van"] or "").split(",") if o.strip()], pa=x["Cómo pararlo"], df=x["En qué se diferencia"]))
hay = {r["nm"] for r in RL}
for n in ley:
    if n not in hay: avisos.append(f"Rol {n}: está en la Leyenda, pero le falta su fila en la hoja Roles")
(OUT / "roles.json").write_text(json.dumps(dict(p=RP, r=[{k: v for k, v in x.items() if v} for x in RL]), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

def lista(n, v): (OUT / n).write_text("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in [{k: y for k, y in q.items() if y not in (None, "")} for q in v]) + "\n]\n", encoding="utf-8")
def mapa(n, v): (OUT / n).write_text("{\n" + ",\n".join(json.dumps(k) + ":" + json.dumps(x, ensure_ascii=False, separators=(",", ":")) for k, x in v.items()) + "\n}\n", encoding="utf-8")
# --- climas y terrenos: quién los pone (po) y quién aprovecha un terreno (us), según lo que diga cada habilidad en la hoja Habilidades
AMB = {"Sun": "sol", "Rain": "lluvia", "Sand": "tormenta de arena", "Snow": "nieve", "Electric Terrain": "campo eléctrico", "Grassy Terrain": "campo de hierba", "Misty Terrain": "campo de niebla", "Psychic Terrain": "campo psíquico"}
pone, usa = collections.defaultdict(list), collections.defaultdict(list)
for a in AB:
    d = (a["d"] or "").lower()
    for k, n in AMB.items():
        cr = re.search(rf"\bcrea {n}\b", d)
        if cr: pone[a["k"]].append(k)
        if "Terrain" in k and (re.search(rf"(^|[^a-zé])(?<!en )con {n}\b", d) or cr and "con ese campo" in d): usa[a["k"]].append(k)
for q in PK:
    for c, de in (("po", pone), ("us", usa)):
        v = [k for k in AMB if any(k in de.get(h, ()) for h in q["h"] if h)]
        if v: q[c] = v
lista("pokemon.json", PK); lista("ataques.json", MV); lista("habilidades.json", AB); mapa("movepools.json", LN); mapa("apariciones.json", SP)
# Cada archivo de js y css lleva en index.html una marca que cambia con su contenido, para que el navegador no use la copia vieja
import hashlib, pathlib
_w = pathlib.Path(__file__).resolve().parent.parent / "web"; _i = _w / "index.html"
_i.write_bytes(re.sub(rb'(?<=")((?:js|css)/[\w-]+\.(?:js|css))(?:\?v=\w+)?(?=")', lambda m: m[1] + b"?v=" + hashlib.md5((_w / m[1].decode()).read_bytes()).hexdigest()[:8].encode(), _i.read_bytes()))
print(f"{len(PK)} Pokémon, {len(MV)} ataques, {len(AB)} habilidades, {len(LN)} movepools, {len(EN)} entrenadores")
for a in dict.fromkeys(avisos): print("AVISO:", a)
