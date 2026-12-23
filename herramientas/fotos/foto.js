const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const ents=JSON.parse(fs.readFileSync('src/ents.json'));
const list=process.argv[2]?process.argv[2].split(','):Object.keys(ents);const S=+(process.argv[3]||256);
(async()=>{const srv=http.createServer((q,r)=>{const f='.'+decodeURI(q.url);fs.existsSync(f)&&fs.statSync(f).isFile()?r.end(fs.readFileSync(f)):(r.setHeader('content-type','text/html'),r.end('<body></body>'))}).listen(8123);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
fs.mkdirSync('fotos',{recursive:true});const fits={};
const work=async(part)=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8123/x');await p.addScriptTag({url:'/web/visor.js'});
await p.evaluate(S=>{window.cv=document.createElement('canvas');cv.width=cv.height=S;window.v=new Visor(cv,{guardar:true});window.c2=document.createElement('canvas');c2.width=c2.height=S;window.GI=v.giro;window.x2=c2.getContext('2d',{willReadFrequently:true});
window.go=async(m,t)=>{const M=await(await fetch('/src/m/'+m+'.json')).json();const im=new Image();im.src='/src/t/'+t+'.png';await im.decode();v.poner(M,im);v.giro=M.g??GI;
for(let k=0;k<9;k++){v.pintar(0);x2.clearRect(0,0,S,S);x2.drawImage(cv,0,0);const d=x2.getImageData(0,0,S,S).data;const fx=new Int32Array(S),fy=new Int32Array(S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(d[(y*S+x)*4+3]>20){fx[x]++;fy[y]++}const ok=z=>[z.findIndex(q=>q>2),z.findLastIndex(q=>q>2)];const[a,c]=ok(fx),[b,e]=ok(fy);
if(c<0){v.enc=[...v.enc.slice(0,3),v.enc[3]*.5];continue}
const w=Math.max(c-a,e-b)/S,ox=((a+c)/2/S-.5)*2/v.enc[3],oy=(.5-(b+e)/2/S)*2/v.enc[3];const cg=Math.cos(v.giro),sg=Math.sin(v.giro),ci=Math.cos(v.incl),si=Math.sin(v.incl);
/* mover el centro en el plano de la pantalla */const X=-ox,Y=oy;const yy=Y*ci,zz=-Y*si;v.enc=[v.enc[0]+X*cg-zz*sg,v.enc[1]+yy,v.enc[2]+X*sg+zz*cg,v.enc[3]*Math.min(6,.9/Math.max(w,.02))];}
v.pintar(0);return[cv.toDataURL('image/png'),v.enc.map(z=>+z.toFixed(4)),v.G.n]}},S);
for(const s of part){try{const r=await p.evaluate(([m,t])=>go(m,t),ents[s]);fs.writeFileSync('fotos/'+s+'.png',Buffer.from(r[0].split(',')[1],'base64'));fits[s]=r[1]}catch(e){console.log('FALLO',s,e.message.slice(0,120))}}await p.close()};
const n=2;await Promise.all([...Array(n)].map((_,i)=>work(list.filter((_,j)=>j%n==i))));
const old=fs.existsSync('fits.json')?JSON.parse(fs.readFileSync('fits.json')):{};fs.writeFileSync('fits.json',JSON.stringify({...old,...fits}));await b.close();srv.close();console.log(Object.keys(fits).length)})();
