const {go}=require('./ver.js');const fs=require('fs');go(async(pg,U)=>{const p=await pg(1280,720,{deviceScaleFactor:2});await p.goto(U+'#entrenadores-jugadores');await p.waitForTimeout(2500);
const I=k=>'data:image/png;base64,'+fs.readFileSync('/root/ps/r_'+k+'.png').toString('base64');
// [imagen, centro x, pies y, alto]
const L=[['gengar-gmax',1012,606,656],['charizard-mega-x',706,596,408],['porygonz',640,680,178],['ilu2',922,668,318],['meowscarada',800,692,284],['weavile',1048,692,214],['greninja-ash',1176,688,290]];
const im={};for(const [k] of L){const b=fs.readFileSync('/root/ps/r_'+k+'.png');im[k]=[b.readUInt32BE(16),b.readUInt32BE(20)]}
await p.evaluate(({L,im,src})=>{document.body.innerHTML=`<style>html{overflow:hidden;scrollbar-gutter:auto}body{margin:0;width:1280px;height:720px;overflow:hidden;position:relative;background:#0b1416}
.f{position:absolute;inset:0;background:linear-gradient(112deg,#3f2560 0 47%,#0c5c69 47.1%);clip-path:polygon(0 0,100% 0,100% 95%,75% 95%,75% 97%,50% 97%,50% 99%,25% 99%,25% 100%,0 100%)}
.s{position:absolute;height:18px;background:rgb(5 12 14/.38);transform:translateX(-50%);clip-path:polygon(4% 0,96% 0,96% 25%,100% 25%,100% 75%,96% 75%,96% 100%,4% 100%,4% 75%,0 75%,0 25%,4% 25%)}
img{position:absolute;transform:translateX(-50%)}h1{position:absolute;left:36px;top:76px;margin:0;font:900 74px/1 var(--cartel);font-stretch:125%;color:#f6faf9}
.d{position:absolute;left:38px;top:176px;width:480px;margin:0;font-size:24px;line-height:1.5;color:#f6faf9}.b{position:absolute;left:38px;top:312px;background:#f6faf9;color:#0b1416;font-weight:800;font-size:27px;padding:20px 28px;border-radius:4px}
.n{position:absolute;left:38px;top:560px;margin:0;color:#f6faf9;font-size:20px;line-height:1.4}.n b{display:block;font:900 34px/1.15 var(--cartel);font-stretch:115%}</style>
<div class="f"></div>${L.map(([k,x,y,h])=>{const w=h*im[k][0]/im[k][1];return `<i class="s" style="left:${x}px;top:${y-11}px;width:${Math.round(w*.72)}px"></i>`}).join('')}${L.map(([k,x,y,h])=>`<img src="${src[k]}" style="${k==='ilu2'?'filter:drop-shadow(0 0 16px rgb(47 212 234/.7));':''}left:${x}px;top:${y-h}px;height:${h}px">`).join('')}
<h1>Boostedmon</h1><p class="d">Pokédex con las stats del server, ataques, habilidades, roles, rivales y dónde sale cada Pokémon.</p><span class="b">Abrir boostedmon.github.io</span><p class="n"><b>TheDrMario</b>Creador del server, con su equipo</p>`},{L,im,src:Object.fromEntries(L.map(([k])=>[k,I(k)]))});
await p.waitForTimeout(900);await p.screenshot({path:'/root/ps/web2.png',clip:{x:0,y:0,width:1280,height:720}});await p.screenshot({path:'/root/ps/web2.jpg',type:'jpeg',quality:90,clip:{x:0,y:0,width:1280,height:720}});
const b=fs.readFileSync('/root/ps/web2.jpg').toString('base64');const q=await pg(1280,720);
await q.setContent(`<title>Web de Boostedmon</title><style>@page{size:1280px 720px;margin:0}body{margin:0}a{display:block;width:1280px;height:719px;overflow:hidden}img{width:1280px;height:720px;display:block}</style><a href="https://boostedmon.github.io/"><img src="data:image/jpeg;base64,${b}" alt="Abrir boostedmon.github.io"></a>`);
await q.waitForTimeout(500);await q.pdf({path:'/mnt/user-data/outputs/Abrir la web de Boostedmon.pdf',printBackground:true,preferCSSPageSize:true})})
