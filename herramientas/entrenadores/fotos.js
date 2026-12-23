const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const E=JSON.parse(fs.readFileSync('/root/wiki/sitio/web/modelos/entrenadores.json'));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.setContent('<body></body>');await p.addScriptTag({path:'/root/wiki/sitio/web/js/visor.js'});
const S=384;for(const k in E){const r=await p.evaluate(async([M,tx,S])=>{const c=document.createElement('canvas');c.width=c.height=S;const v=new Visor(c,{guardar:true});const im=new Image();im.src=tx;await im.decode();v.poner(M,im);const R=[];
v.giro=-.42;v.incl=.06;v.enc=[0,22.4,0,.083];v.pintar(0);R.push(c.toDataURL());v.giro=-.62;v.incl=.2;v.enc=M.f;v.pintar(0);R.push(c.toDataURL());v.g.getExtension('WEBGL_lose_context').loseContext();return R},[...E[k],S]);
r.forEach((x,i)=>fs.writeFileSync(`/root/wiki/entre/f_${k}_${i}.png`,Buffer.from(x.split(',')[1],'base64')))}await b.close()})();
