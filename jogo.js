const c=document.getElementById('c');let g=c.getContext('2d');const TW=32,TH=16,gente={};
let eu,ws,cam={x:0,y:300},vis={x:0,y:300},Z=1,L=innerWidth,A=innerHeight,D=1; // L e A: tamanho da tela; D: nitidez
const hoje=new Date(),NATAL=hoje.getMonth()===11||(hoje.getMonth()===0&&hoje.getDate()<7); // enfeites só na época
const iso=(x,y,z=0)=>[(x-y)*TW/2,(x+y)*TH/2-z];
function tom(h,f){const n=parseInt(h.slice(1),16);return`rgb(${[16,8,0].map(s=>Math.min(255,((n>>s)&255)*f)|0)})`}
function poli(p,cor){g.fillStyle=cor;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.fill()}
function caixa(x,y,w,d,h,cor,z=0){
  const t=[iso(x,y,z+h),iso(x+w,y,z+h),iso(x+w,y+d,z+h),iso(x,y+d,z+h)];
  poli([t[3],t[2],iso(x+w,y+d,z),iso(x,y+d,z)],tom(cor,.8));
  poli([t[2],t[1],iso(x+w,y,z),iso(x+w,y+d,z)],tom(cor,.65));poli(t,cor)}
const gamer=(x,y)=>Object.values(gente).some(p=>p.mesa&&p.mesa.x===x&&p.mesa.y===y-1&&p.mesa.deco.includes('gamer'));
const encosto=(x,y)=>{const k=gamer(x,y);caixa(x+.24,y+.7,.52,.1,k?19:13,k?'#d62828':'#2b2b30',7);if(k)caixa(x+.42,y+.8,.16,.01,17,'#1c1e22',8)};
const sentado=p=>!p.rota.length&&MAPA.assento(Math.round(p.vx),Math.round(p.vy));
const ocupada=(x,y)=>Object.values(gente).some(p=>sentado(p)&&Math.round(p.vx)===x&&Math.round(p.vy)===y);
let travada=0;
const P={
  impressora:o=>{const treme=travada?Math.sin(performance.now()/40)*.04:0;
    caixa(o.x+.1,o.y+.15,.8,.7,11,'#6d757d');caixa(o.x+.12+treme,o.y+.2,.76,.6,9,'#e9ecef',11);caixa(o.x+.3+treme,o.y+.3,.4,.3,2,travada?'#ff3b30':'#2e7d46',20);
    if(travada){const t=performance.now()/500;for(let i=0;i<3;i++){const f=(t+i/3)%1,[a,b]=iso(o.x+.5,o.y+.5,24+f*30);g.fillStyle=`rgba(80,80,80,${.6*(1-f)})`;g.beginPath();g.arc(a+Math.sin(i*2+t)*6,b,3+f*7,0,7);g.fill()}}},
  parede:o=>{for(let i=0;i<o.w;i++)for(let j=0;j<o.d;j++){const x=o.x+i,y=o.y+j;let z=0;
    for(const[h,k]of[[3,'#e9e6df'],[1,'#2f5d3f'],[1,'#e8cf7a'],[1,'#3f9ccf'],[3,'#a8d5b5'],[1,'#2f6b45']]){caixa(x,y,1,1,h,k,z);z+=h}
    if(NATAL&&(x+y)%2===0)caixa(x+.4,y+.4,.2,.2,3,['#ff4d4d','#ffd84d','#4dc3ff'][(x*3+y)%3],z)}},
  mesa:o=>{const n=o.x*7+o.y*3;
    for(const dx of [.08,o.w-.2])caixa(o.x+dx,o.y+.15,.12,.7,10,'#8d949a');
    caixa(o.x,o.y,o.w,o.d,3,'#e4e6e8',10);caixa(o.x,o.y,o.w,.12,14,'#b9bec2',13);
    caixa(o.x+.7,o.y+.3,.2,.15,3,'#30353c',13);caixa(o.x+.45,o.y+.32,.7,.1,10,'#22262e',16);caixa(o.x+.5,o.y+.42,.6,.02,7,['#bfe3ff','#f6c9ee','#ffe2b8'][n%3],17.5);
    caixa(o.x+.5,o.y+.65,.6,.2,1,'#3a3f47',13);caixa(o.x+1.4,o.y+.45,.35,.35,2+n%4,'#ffffff',13);
    caixa(o.x+.12,o.y+.6,.16,.16,7,['#e8b923','#c0392b','#2e7d46'][n%3],13)},
  cadeira:o=>{caixa(o.x+.45,o.y+.45,.1,.1,5,'#55585e');caixa(o.x+.22,o.y+.22,.56,.56,2,gamer(o.x,o.y)?'#d62828':'#3a3a42',5);if(!ocupada(o.x,o.y))encosto(o.x,o.y)},
  cafeteira:o=>{caixa(o.x,o.y,1,1,13,'#6d757d');caixa(o.x+.25,o.y+.25,.5,.5,14,'#b3261e',13);caixa(o.x+.75,o.y+.4,.1,.2,3,'#ffffff',17)},
  estante:o=>{const cores=['#e8b923','#2f6fb5','#c0392b','#2e7d46','#f2f2f2'];
    for(let z=0;z<3;z++){caixa(o.x,o.y,o.w,o.d,2,'#9aa0a6',z*12);
      for(let i=0;i<3;i++)caixa(o.x+.08,o.y+.08+i*.29,.84,.25,9,cores[(o.x+o.y*2+z*3+i)%5],z*12+2)}
    caixa(o.x,o.y,o.w,o.d,2,'#9aa0a6',36)},
  arquivo:o=>{caixa(o.x,o.y,o.w,o.d,26,'#a7adb3');for(const z of [7,15,23]){caixa(o.x+.3,o.y+o.d,.4,.04,2,'#555c63',z-2)}
    caixa(o.x+.12,o.y+.12,.76,.76,7,(o.x+o.y)%3?'#e8b923':'#b9925f',26)},
  armario:o=>caixa(o.x,o.y,o.w,o.d,30,'#4a4f5c'),
  geladeira:o=>caixa(o.x+.1,o.y+.1,.8,.8,34,'#f4f6f7'),
  fogao:o=>{caixa(o.x,o.y,1,1,14,'#eef0f0');caixa(o.x+.2,o.y+.2,.6,.6,6,'#888f95',14)},
  pia:o=>{caixa(o.x,o.y,o.w,o.d,13,'#6d757d');caixa(o.x+.2,o.y+.2,.6,.6,2,'#dfe8ec',13)},
  vaso:o=>{caixa(o.x+.25,o.y+.25,.5,.5,8,'#ffffff');caixa(o.x+.25,o.y+.1,.5,.2,16,'#ffffff')},
  mesacozinha:o=>{caixa(o.x,o.y,o.w,o.d,13,'#b98a7a');caixa(o.x,o.y+.25,o.w,.5,1,'#8a5445',13)},
  banco:o=>{for(let i=0;i<o.w;i++){caixa(o.x+i+.1,o.y+.2,.8,.6,7,'#2463ad');caixa(o.x+i+.1,o.y+.2,.8,.15,10,'#2463ad',7)}},
  tv:o=>{caixa(o.x,o.y,1,.8,18,'#a7adb3');caixa(o.x+.1,o.y+.3,.8,.2,14,'#2456c9',18)},
  noel:o=>{caixa(o.x+.2,o.y+.2,.6,.6,16,'#c8252c');caixa(o.x+.3,o.y+.3,.4,.4,8,'#f1c8a5',16);caixa(o.x+.3,o.y+.3,.4,.4,8,'#c8252c',24)},
  arvore:o=>{caixa(o.x+.4,o.y+.4,.2,.2,10,'#6b4a2f');[0,1,2].forEach(i=>caixa(o.x+.1+i*.13,o.y+.1+i*.13,.8-i*.26,.8-i*.26,9,'#2e7d46',10+i*9))},
  moto:o=>{caixa(o.x+.1,o.y+.35,.45,.3,9,'#222222');caixa(o.x+1.4,o.y+.35,.45,.3,9,'#222222');caixa(o.x+.3,o.y+.3,1.3,.4,9,'#f2f2f2',7);caixa(o.x+.4,o.y+.35,.7,.3,4,'#222222',16)},
  cachorro:o=>{caixa(o.x+.2,o.y+.35,.6,.3,8,'#6e5138',3);caixa(o.x+.7,o.y+.35,.25,.3,8,'#5a4029',8)}
};
function boneco(p){
  const agora=performance.now(),anda=p.rota.length,senta=sentado(p),naCadeira=senta&&!(p.vx>16&&p.vx<30&&p.vy>0&&p.vy<2.5);
  const danca=!senta&&agora<p.dancaAte,fase=anda&&!p.moto?Math.sin(agora/110):0;
  const costas=naCadeira||(!senta&&p.costas),lado=naCadeira?1:p.lado||(costas?1:-1);
  const [fx,fy]=iso(p.vx+.5,p.vy+.5,senta?7:0);
  const esc=(h,f)=>tom(h,f),curta=p.roupa==='vestido'||p.roupa==='saia';
  const traco=(pts,cor,w)=>{g.strokeStyle=cor;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};
  const oval=(x,y,rx,ry,cor,a=0,b=7)=>{g.fillStyle=cor;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.fill()};
  const forma=(cor,f)=>{g.fillStyle=cor;g.beginPath();f();g.closePath();g.fill()};
  const volume=(h,x0,x1)=>{const d=g.createLinearGradient(x0,0,x1,0);d.addColorStop(0,esc(h,1.18));d.addColorStop(.55,esc(h,1));d.addColorStop(1,esc(h,.68));return d};
  if(p.moto){const m={x:p.vx-.45,y:p.vy+.1};g.save();if(lado<0){g.translate(fx*2,0);g.scale(-1,1)}P.moto(m);g.restore()}
  if(!senta&&!p.moto){oval(0+fx,fy+1,11,4.5,'rgba(0,0,0,.22)')}
  g.save();
  g.translate(fx+(p.moto?-2:0)+(danca?Math.sin(agora/130)*3:0),fy-(danca?Math.abs(Math.sin(agora/130))*5:p.moto?9:anda?Math.abs(fase)*1.3:0));
  g.scale(lado,1); // espelha conforme o lado para onde anda
  const q=senta?-11:-19;           // quadril
  const om=q-17;                   // ombros
  const cy=om-9.5;                 // centro da cabeça
  const calca=curta?p.pele:p.calca;
  // ---- cabelo de trás ----
  const cab=p.tinta,cb=p.cabelo,cap=p.chapeu==='capacete';
  if(!costas){
    if(cb==='longo')forma(esc(cab,.8),()=>{g.moveTo(-8,cy);g.bezierCurveTo(-10,cy-12,10,cy-12,8,cy);g.quadraticCurveTo(11,cy+14,6,om+9);g.lineTo(-6,om+9);g.quadraticCurveTo(-11,cy+14,-8,cy)});
    if(cb==='black'&&!cap)oval(0,cy-3,12,11.5,esc(cab,.85));
    if(cb==='rabo')traco([[-5,cy-4],[-10,cy+2],[-8,cy+11]],esc(cab,.8),4.5);
    if(p.extra==='mochila')forma('#24486a',()=>g.roundRect(-10,om+1,8,13,3));
    if(p.extra==='capa')forma('#b3202a',()=>{const v=anda?5+Math.sin(agora/90)*2:0;g.moveTo(-6,om);g.lineTo(6,om);g.lineTo(9-v,q+12);g.lineTo(-10-v,q+13)})}
  // ---- pernas e sapatos ----
  for(const s of[-1,1]){const hx=s*3;
    if(senta){const jx=hx+6,jy=q+(naCadeira?-3:4);traco([[hx,q],[jx,jy]],esc(calca,s<0?.8:1),5);traco([[jx,jy],[jx,jy+9]],esc(calca,s<0?.75:.92),4.6);oval(jx+1,jy+10,3.6,2.2,'#1f2126')}
    else{const passo=fase*s,px=hx+passo*4.5,py=-1.5-Math.max(0,passo)*3;
      traco([[hx,q],[hx+passo*2.5+(anda?.8:0),q/2],[px,py]],esc(calca,s<0?.82:1),curta?4:5);oval(px+1.2,py+1,3.6,2.3,'#1f2126');oval(px+1.6,py+.3,2,1,'#4a4d55')}}
  // ---- braços ----
  const braco=s=>{const sx=s*6.6,sy=om+3;let cx=sx+s*1.6,cyb=sy+7,mx=sx+s*1.4-fase*s*4,my=sy+13;
    if(danca){cx=s*11;cyb=om+1;mx=s*10+Math.sin(agora/130+s)*2;my=om-8}
    else if(senta){cx=sx+2;cyb=sy+7;mx=sx+7;my=sy+9}
    else if(s>0&&(p.copo||p.carrega||p.mao==='garrafa'||p.mao==='guarda-chuva')){cx=sx+2;cyb=sy+7;mx=sx+5;my=sy+6}
    traco([[sx,sy],[cx,cyb],[mx,my]],p.pele,3.4);
    traco([[sx,sy],p.roupa==='social'?[mx-(mx-cx)*.2,my-(my-cyb)*.2]:[(sx+cx)/2,(sy+cyb)/2]],esc(p.cor,s<0?.82:1.05),4.6);
    if(p.roupa==='social')traco([[cx,cyb],[mx-(mx-cx)*.2,my-(my-cyb)*.2]],esc(p.cor,s<0?.82:1.05),4);
    oval(mx,my,2.1,2.1,p.pele);return[mx,my]};
  braco(-1);
  // ---- tronco, saia e detalhes ----
  if(curta){const c=p.roupa==='saia'?p.calca:p.cor,fim=senta?q+3:q+10;forma(volume(c,-9,9),()=>{g.moveTo(-6,q-3);g.lineTo(6,q-3);g.lineTo(9,fim);g.quadraticCurveTo(0,fim+2,-9,fim)})}
  forma(volume(p.cor,-8,8),()=>{g.moveTo(-7.5,om+3);g.quadraticCurveTo(-7,om-.5,-3,om-1);g.lineTo(3,om-1);g.quadraticCurveTo(7,om-.5,7.5,om+3);g.quadraticCurveTo(6,om+9,5.8,q+1);g.lineTo(-5.8,q+1);g.quadraticCurveTo(-6,om+9,-7.5,om+3)});
  if(!curta){traco([[-5.2,q],[5.2,q]],esc(p.calca,.7),2.4);if(!costas)oval(.5,q,1,1,'#d9b44a')}
  forma(esc(p.pele,.86),()=>g.rect(-2.4,om-4,4.8,4.5));
  if(!costas){
    if(p.roupa==='social'){forma('#fff',()=>{g.moveTo(-3.5,om-1);g.lineTo(3.5,om-1);g.lineTo(.5,om+7)});traco([[.3,om+1],[.5,om+11]],'#24304f',2);traco([[-3.5,om-1],[-.5,om+9]],esc(p.cor,.6),1);traco([[3.5,om-1],[1.5,om+9]],esc(p.cor,.6),1)}
    else oval(0,om-1,3.2,2.4,p.pele,0,Math.PI);
    if(p.extra==='cracha'){traco([[-2.5,om],[2.5,om+8]],'#2456c9',.8);forma('#fff',()=>g.rect(1,om+8,4.5,5.5));forma('#2456c9',()=>g.rect(1,om+8,4.5,1.6))}
    if(p.extra==='mochila')for(const s of[-1,1])traco([[s*4.5,om],[s*5,om+11]],'#2e5d8a',1.6)}
  else if(p.extra==='capa')forma(volume('#d62828',-10,10),()=>{const v=anda?Math.sin(agora/90)*2:0;g.moveTo(-6.5,om);g.lineTo(6.5,om);g.lineTo(9.5+v,q+13);g.quadraticCurveTo(0,q+16,-9.5+v,q+13)});
  else if(p.extra==='mochila'){forma(volume('#2e5d8a',-7,7),()=>g.roundRect(-6.5,om+1,13,14,4));traco([[-4,om+9],[4,om+9]],'#24486a',1)}
  // ---- cabeça ----
  if(!costas){oval(-7.4,cy+.5,1.7,2.4,esc(p.pele,.9));oval(7.4,cy+.5,1.7,2.4,esc(p.pele,.9))}
  forma(volume(p.pele,-8,8),()=>{g.moveTo(-7.4,cy-1);g.bezierCurveTo(-7.6,cy-11,7.6,cy-11,7.4,cy-1);g.bezierCurveTo(7.2,cy+5,3.5,cy+8.6,.6,cy+8.6);g.bezierCurveTo(-3,cy+8.6,-7.2,cy+5,-7.4,cy-1)});
  if(!costas){const r=p.rosto||'',pisca=(agora+(p.id||0)*700)%3800<130;
    for(const ex of[-2.6,3.4]){if(pisca)traco([[ex-1.4,cy],[ex+1.4,cy]],'#2a1d18',.8);else{oval(ex,cy,1.7,1.35,'#fff');oval(ex+.35,cy+.1,.95,1.1,'#2a1d18');oval(ex+.7,cy-.35,.3,.3,'#fff')}
      traco([[ex-1.8,cy-2.7],[ex,cy-3.3],[ex+1.8,cy-2.8]],esc(cab,.8),.9)}
    traco([[.8,cy+.8],[1.6,cy+3],[.6,cy+3.2]],esc(p.pele,.72),.8);
    if(r.includes('barba'))forma(esc(cab,.95),()=>{g.moveTo(-6.8,cy+1);g.quadraticCurveTo(-5,cy+10.5,.6,cy+10.2);g.quadraticCurveTo(6,cy+10,7,cy+1);g.quadraticCurveTo(4,cy+4.5,.8,cy+4.2);g.quadraticCurveTo(-3,cy+4.5,-6.8,cy+1)});
    const sorri=p.emo&&agora<p.emoAte;
    if(sorri){oval(.6,cy+5.2,2.2,2,'#7a2e2e',0,Math.PI)}else traco([[-1.4,cy+5.4],[.6,cy+6.2],[2.6,cy+5.4]],'#8a3f38',1);
    if(r==='bigode')traco([[-2.2,cy+4.8],[.6,cy+3.8],[3.4,cy+4.8]],esc(cab,.9),1.6);
    if(r==='escuros'){traco([[-7,cy-1.2],[7.2,cy-1]],'#111',1);for(const ex of[-2.6,3.4])forma('#15161a',()=>g.roundRect(ex-2.7,cy-2,5.4,4.2,1.6));traco([[-3.8,cy-1],[-2.6,cy-1]],'#6d757d',.7)}
    if(r.startsWith('oculos')){g.strokeStyle='#15161a';g.lineWidth=.9;for(const ex of[-2.6,3.4]){g.beginPath();g.roundRect(ex-2.5,cy-2,5,4,1.5);g.stroke()}traco([[-.1,cy-.6],[.9,cy-.6]],'#15161a',.9);traco([[-5.1,cy-.8],[-7.3,cy-1.2]],'#15161a',.8)}}
  // ---- cabelo ----
  if(cb!=='careca'){
    const touca=()=>forma(volume(cab,-9,9),()=>{
      if(costas){g.moveTo(-7.9,cy);g.bezierCurveTo(-9,cy-13,9,cy-13,7.9,cy);g.quadraticCurveTo(7,cy+7,0,cy+7.5);g.quadraticCurveTo(-7,cy+7,-7.9,cy)}
      else{g.moveTo(-7.9,cy+1);g.bezierCurveTo(-10,cy-13.5,9.5,cy-13.5,8,cy);g.quadraticCurveTo(7,cy-5,4,cy-5.5);g.quadraticCurveTo(-1,cy-3.5,-5.8,cy-4.5);g.quadraticCurveTo(-6.4,cy-2,-7.9,cy+1)}});
    if(cb==='black'){if(costas)oval(0,cy-3,12,11.5,volume(cab,-12,12));else if(!cap)forma(volume(cab,-12,12),()=>{g.ellipse(0,cy-6.5,11,7,0,Math.PI,0);g.quadraticCurveTo(0,cy-3,-11,cy-6.5)})}
    else touca();
    if(cb==='cacheado')for(const[a,b]of[[-7,-4],[-5,-8],[0,-10],[5,-8],[7.5,-4],[-8,0],[8,0]])oval(a,cy+b,3.4,3.4,esc(cab,a<0?1.15:.9));
    if(cb==='longo'){if(costas)forma(volume(cab,-9,9),()=>{g.moveTo(-8,cy-2);g.lineTo(8,cy-2);g.quadraticCurveTo(10,cy+12,6,om+10);g.quadraticCurveTo(0,om+13,-6,om+10);g.quadraticCurveTo(-10,cy+12,-8,cy-2)});
      else for(const s of[-1,1])traco([[s*7,cy-4],[s*8,cy+4],[s*6.5,om+6]],esc(cab,s<0?1:.8),3)}
    if(cb==='coque'&&!cap)oval(0,cy-11,4.2,3.8,volume(cab,-4,4));
    if(cb==='topete'&&!cap)forma(esc(cab,1.1),()=>{g.moveTo(-4,cy-8);g.quadraticCurveTo(1,cy-17,9,cy-10);g.quadraticCurveTo(4,cy-7,-4,cy-8)});
    if(cb==='rabo'&&costas)traco([[0,cy-3],[1,cy+5],[-1,om+8]],esc(cab,1.1),5);
    if(cb==='tranca'){const bx=costas?0:7;for(let i=0;i<6;i++)oval(bx+(i%2?.8:-.8),cy+2+i*3.1,2.4,2.2,esc(cab,i%2?1.15:.9));oval(bx,cy+20.5,1.3,1.3,'#d62828')}}
  // ---- na cabeça ----
  const t=cy-(cb==='black'?11:7);
  if(p.chapeu==='gorro'){forma(volume('#d62828',-8,8),()=>{g.moveTo(-8,t);g.quadraticCurveTo(-2,t-14,9,t-7);g.lineTo(11,t-1);g.quadraticCurveTo(6,t-6,8,t)});traco([[-7.6,t],[0,t-1.6],[7.6,t]],'#fff',3.2);oval(11,t,2.6,2.6,'#fff')}
  if(p.chapeu==='bone'){oval(0,t+.5,8,6,volume('#2456c9',-8,8),Math.PI,0);forma('#1b3f8f',()=>g.ellipse(costas?0:5.5,t+.8,costas?5:7,1.9,0,0,7));oval(0,t-5.4,1.2,1,'#1b3f8f')}
  if(p.chapeu==='chef'){for(const[a,b,k]of[[-5,-9,5],[5,-9,5],[0,-12,6]])oval(a,t+b,k,k*.85,'#f2f2ee');forma(volume('#ffffff',-8,8),()=>g.roundRect(-7.5,t-7,15,8,2))}
  if(p.chapeu==='flores')for(let i=0;i<7;i++){const a=-7.5+i*2.5,b=t-1-Math.sin(i/6*Math.PI)*-1.6;oval(a,b,2.3,2.3,['#e8527a','#f0cb5b','#fff'][i%3]);oval(a,b,.8,.8,'#c98a2b')}
  if(p.chapeu==='cartola'){oval(0,t+1,11.5,3,'#17181c');forma(volume('#2b2d33',-7,7),()=>{g.moveTo(-6.8,t);g.lineTo(-7.6,t-15);g.quadraticCurveTo(0,t-17.5,7.6,t-15);g.lineTo(6.8,t);g.quadraticCurveTo(0,t+2.5,-6.8,t)});traco([[-6.8,t-2],[0,t-.4],[6.8,t-2]],'#a33a2a',2.4)}
  if(p.chapeu==='palha'){oval(0,t+1,13,3.6,'#c99a3f');forma(volume('#e3bd62',-8,8),()=>{g.moveTo(-7.5,t);g.quadraticCurveTo(-7,t-9,0,t-9);g.quadraticCurveTo(7,t-9,7.5,t);g.quadraticCurveTo(0,t+3,-7.5,t)});traco([[-7.3,t-1],[0,t+.6],[7.3,t-1]],'#a33a2a',2)}
  if(p.chapeu==='coroa'){forma(volume('#f2c230',-8,8),()=>{g.moveTo(-7.5,t+1);g.lineTo(-8.5,t-8);g.lineTo(-4,t-3.5);g.lineTo(0,t-10);g.lineTo(4,t-3.5);g.lineTo(8.5,t-8);g.lineTo(7.5,t+1);g.quadraticCurveTo(0,t+3,-7.5,t+1)});for(const[a,b,k]of[[-8.5,-8,'#e63946'],[0,-10,'#2f86b8'],[8.5,-8,'#e63946']])oval(a,t+b,1.4,1.4,k)}
  if(cap){oval(0,cy-3,10.5,11,volume('#e63946',-10,10),Math.PI*.95,Math.PI*2.05);if(!costas)traco([[-8.5,cy-4.5],[0,cy-6],[8.5,cy-4.5]],'#2b2d33',2.4);traco([[-4,cy-12],[2,cy-13.5]],'rgba(255,255,255,.6)',1.6)}
  if(p.chapeu==='fone'){g.strokeStyle='#17181c';g.lineWidth=2;g.beginPath();g.arc(0,cy-1,9.6,Math.PI,0);g.stroke();for(const s of[-1,1])oval(s*8.8,cy+.5,2.6,3.8,'#17181c')}
  // ---- braço da frente e objeto ----
  const[mx,my]=braco(1);
  if(p.copo||p.carrega==='cafe'){forma('#fff',()=>g.roundRect(mx-2,my-4,4.6,6,1));traco([[mx-.3,my-6],[mx+.7,my-8],[mx,my-10]],'rgba(255,255,255,.7)',.8)}
  else if(p.mao==='garrafa'&&!p.carrega){forma(volume('#d62828',mx-2,mx+3),()=>g.roundRect(mx-2,my-7,4.4,11,1.5));forma('#eee',()=>g.rect(mx-.9,my-9,2.2,2))}
  else if(p.mao==='pasta'||p.carrega){forma('#d9a441',()=>g.roundRect(mx-4,my-1,9,11,1));traco([[mx-2,my+3],[mx+3,my+3]],'#8a6a2a',.8)}
  else if(p.mao==='guarda-chuva'&&!senta){traco([[mx,my+2],[mx-2,cy-17]],'#444',1.2);forma(volume('#7b2cbf',-18,14),()=>{g.moveTo(-19,cy-14);g.quadraticCurveTo(-2,cy-35,15,cy-14);for(let i=0;i<4;i++)g.quadraticCurveTo(15-i*8.5-4.25,cy-19,15-(i+1)*8.5,cy-14)})}
  g.restore();
  if(naCadeira)encosto(Math.round(p.vx),Math.round(p.vy))}
const tom2=(h,f)=>'#'+[1,3,5].map(i=>Math.min(255,parseInt(h.slice(i,i+2),16)*f|0).toString(16).padStart(2,'0')).join('');
function bicho(tipo,x,y,anda){const h=anda?Math.abs(Math.sin(performance.now()/80))*2:0;
  if(tipo==='arara'){const n=performance.now(),v=32+Math.sin(n/220)*4,b=Math.sin(n/70)*3;caixa(x+.44,y+.1,.12,.35,3,'#2456c9',v);caixa(x+.12,y+.38,.76,.2,2,'#f0b429',v+4+b);caixa(x+.36,y+.36,.28,.32,8,'#d62828',v);caixa(x+.39,y+.54,.22,.22,7,'#e63946',v+6);caixa(x+.45,y+.75,.1,.1,4,'#222222',v+6);return}
  if(tipo==='boto'){const n=performance.now(),v=10+Math.sin(n/300)*4,k='#ec8fb0';caixa(x+.2,y+.3,.6,.4,1,'rgba'&&'#7fc4e8',0);caixa(x+.44,y-.12,.12,.2,3,k,v+4);caixa(x+.28,y+.02,.44,.7,9,k,v);caixa(x+.44,y+.3,.1,.25,5,'#d9769b',v+9);caixa(x+.36,y+.7,.28,.22,7,'#f3a9c3',v);caixa(x+.44,y+.92,.12,.24,3,'#d9769b',v+1);caixa(x+.4,y+.93,.03,.01,2,'#222222',v+5);return}
  if(tipo==='capivara'){const k='#9a6b43';for(const[a,b]of[[.28,.1],[.58,.1],[.28,.72],[.58,.72]])caixa(x+a,y+b,.14,.14,4,'#6e4a2c',h*(a<.5?1:.4));caixa(x+.22,y+.02,.56,.86,11,k,3+h);caixa(x+.3,y+.7,.4,.42,10,tom2(k,1.08),9+h);for(const a of[.32,.6])caixa(x+a,y+.72,.08,.08,3,'#6e4a2c',19+h);caixa(x+.36,y+1.12,.28,.01,4,'#3d2817',11+h);return}
  if(tipo==='passarinho'){const v=30+Math.sin(performance.now()/200)*4;caixa(x+.38,y+.38,.24,.24,6,'#f4c430',v);caixa(x+.45,y+.62,.1,.1,2,'#e76f51',v+2);caixa(x+.25,y+.44,.5,.1,2,'#d4a017',v+3+Math.sin(performance.now()/60)*2);return}
  const gato=tipo==='gato',cor=tipo==='caramelo'?'#c98a45':gato?'#8d8d99':'#f1e3c8';
  for(const[a,b]of[[.34,.25],[.56,.25],[.34,.65],[.56,.65]])caixa(x+a,y+b,.1,.1,4,cor,h*(a<.5?1:.4));
  caixa(x+.32,y+.22,.36,.54,7,cor,4+h);caixa(x+.46,y+.14,.08,.08,gato?11:7,cor,9+h);caixa(x+.32,y+.62,.36,.28,8,cor,8+h);
  for(const a of[.33,.57])caixa(x+a,y+.66,.1,.1,gato?5:4,gato?cor:'#8a5a2b',16+h);
  caixa(x+.39,y+.9,.06,.01,2,'#111111',12+h);caixa(x+.55,y+.9,.06,.01,2,'#111111',12+h)}
const $=i=>document.getElementById(i);
// ---------- textos na cena ----------
function pilula(txt,x,y,fundo,cor,peso=''){g.font=peso+'10.5px ui-rounded,"Segoe UI",sans-serif';const w=g.measureText(txt).width+12;g.fillStyle=fundo;g.beginPath();g.roundRect(x-w/2,y-11,w,15,7.5);g.fill();g.fillStyle=cor;g.textAlign='center';g.fillText(txt,x,y)}
const rotulo=(txt,x,y,fundo,cor)=>pilula(txt,x,y,fundo,cor);
function balao(txt,x,y){g.font='11px ui-rounded,"Segoe UI",sans-serif';const linhas=[''];
  for(let p of txt.split(' ')){while(p.length>22){linhas.push(p.slice(0,22));p=p.slice(22)}const t=(linhas.at(-1)+' '+p).trim();if(g.measureText(t).width>130&&linhas.at(-1))linhas.push(p);else linhas[linhas.length-1]=t}
  const l=linhas.filter(Boolean),w=Math.max(...l.map(t=>g.measureText(t).width))+16,h=l.length*13+9;
  g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.roundRect(x-w/2+1,y-h-4,w,h,8);g.fill();
  g.fillStyle='#fffdf7';g.beginPath();g.roundRect(x-w/2,y-h-6,w,h,8);g.fill();g.beginPath();g.moveTo(x-5,y-7);g.lineTo(x+5,y-7);g.lineTo(x,y);g.fill();
  g.fillStyle='#1d2b25';g.textAlign='center';l.forEach((t,i)=>g.fillText(t,x,y-h+7+i*13))}

// ---------- desenhos prontos: cada móvel parado vira uma imagem só, para não pesar ----------
const moldes={};
function molda(o,alto,S=3){const[ax,ay]=iso(o.x,o.y),lx=-o.d*16-28,w=(o.w+o.d)*16+56,h=(o.w+o.d)*8+alto+8,cv=document.createElement('canvas'),velho=g;cv.width=w*S;cv.height=h*S;
    g=cv.getContext('2d');g.scale(S,S);g.translate(-ax-lx,-ay+alto);P[o.t](o);g=velho;return{cv,lx,ly:-alto,w,h,S}}
function carimbo(chave,o,alto=78){const m=moldes[chave]||(moldes[chave]=molda(o,alto));
  const[ax,ay]=iso(o.x,o.y);g.drawImage(m.cv,ax+m.lx,ay+m.ly,m.w,m.h)}
const VIVOS=new Set(['impressora','cadeira','radio','quadro','arvore']);
const IGUAIS=new Set(['mangueira','acai','arbusto','poste','banquinho','guardasol']),INTEIROS=new Set(['banco','moto','banquinho','barraca','placa']);
const ALTO={mangueira:112,acai:112,poste:80,mastro:120,placa:60,igreja:150,camara:80,correios:60,casa:70,mercadinho:70,quiosque:60,teto:80};
// prédios são cortados em tiras verticais, para as pessoas passarem na frente e atrás do jeito certo
const predios=[];
function predio(o){const n=o.w+o.d,tiras=[];o.alfa=1;predios.push(o);
  for(let i=0;i<n;i++){const k=(i<o.w?o.x+i+o.y+o.d-1:o.x+o.w-1+o.y+o.d-1-(i-o.w));tiras.push({k,f:()=>{if(o.alfa<.03)return;
    const m=moldes[o.t+o.x+','+o.y]||(moldes[o.t+o.x+','+o.y]=molda(o,ALTO[o.t],2)),[ax,ay]=iso(o.x,o.y),a=i?(i*16-o.d*16):m.lx,b=i<n-1?((i+1)*16-o.d*16):m.lx+m.w;
    g.globalAlpha=o.alfa;g.drawImage(m.cv,(a-m.lx)*m.S,0,(b-a)*m.S,m.cv.height,ax+a,ay+m.ly,b-a,m.h);g.globalAlpha=1}})}
  o.tiras=tiras}
function vePredios(l,eup){for(const o of predios){const[a,b]=iso(o.x,o.y),n=o.w+o.d;
    if((a+o.w*16+30-vis.x)*Z<-L/2||(a-o.d*16-30-vis.x)*Z>L/2||(b+n*8-vis.y)*Z<-A/2||(b-ALTO[o.t]-vis.y)*Z>A/2)continue;
    if(o.t!=='teto'){let quer=1;if(eup&&eup.vx<o.x+o.w&&eup.vy<o.y+o.d){const[u,v]=iso(eup.vx+.5,eup.vy+.5);if(u>a-o.d*16-14&&u<a+o.w*16+14&&v>b-ALTO[o.t]*.8)quer=.35}o.alfa+=(quer-o.alfa)*.15}
    l.push(...o.tiras)}}
const naTela=(x,y,folga=90)=>{const[a,b]=iso(x,y);return Math.abs(a-vis.x)*Z<L/2+folga*Z&&Math.abs(b-vis.y)*Z<A/2+folga*Z};
// ordem de desenho: móveis longos são fatiados em pedaços de 1x1 ou em faixas
const itens=[];for(const o of MAPA.objs){
  if(o.t==='parede'){for(let i=0;i<o.w;i++)for(let j=0;j<o.d;j++){const x=o.x+i,y=o.y+j,ch='parede'+(x+y)%2+(x*3+y)%3;itens.push({x,y,k:x+y,f:()=>{
    const tapa=Object.values(gente).some(p=>{const a=x-p.vx,b=y-p.vy;return a+b>0&&a+b<4&&Math.abs(a-b)<2});
    g.globalAlpha=tapa?.3:1;carimbo(ch,{t:'parede',x,y,w:1,d:1});g.globalAlpha=1}})}continue}
  if(['igreja','camara','correios','casa','mercadinho','quiosque'].includes(o.t)){predio(o);continue}
  const inteiro=INTEIROS.has(o.t),largo=inteiro||o.t==='mesa'?o.w:1,fundo=inteiro?o.d:1;
  for(let i=0;i<o.w;i+=largo)for(let j=0;j<o.d;j+=fundo){const s={t:o.t,x:o.x+i,y:o.y+j,w:largo,d:fundo},ch=IGUAIS.has(s.t)?s.t:s.t+s.x+','+s.y;
    itens.push({x:s.x,y:s.y,k:inteiro?o.x+o.y+(o.w+o.d)/2-1:s.x+s.y+(s.w-1)/2,f:()=>VIVOS.has(s.t)?P[s.t](s):carimbo(ch,s,ALTO[s.t])})}}
const caminho=(a,b)=>MAPA.caminho(a,b)||[];
let antes=0;const cao={vx:22,vy:12,rota:[]};
function anima(p,dt,vel){let s=vel*dt;while(s>0&&p.rota[0]){const n=p.rota[0],dx=n[0]-p.vx,dy=n[1]-p.vy,d=Math.hypot(dx,dy);
  if(dx+dy)p.costas=dx+dy<0;if(dx-dy)p.lado=dx>dy?1:-1;
  if(d<=s){p.vx=n[0];p.vy=n[1];p.rota.shift();s-=d}else{p.vx+=dx/d*s;p.vy+=dy/d*s;s=0}}}

// ---------- tela ----------
let nitidez=Math.min(devicePixelRatio||1,2),lentos=0,contados=0,zoom=1;
function tamanho(){L=innerWidth;A=innerHeight;D=nitidez;c.width=L*D;c.height=A*D;c.style.width=L+'px';c.style.height=A+'px'}
addEventListener('resize',tamanho);tamanho();
const olhar={x:0,y:0};let tremor=0,mira=null,alvoChao=null;
const losango=(x,y,cor,m=0)=>poli([iso(x+m,y+m),iso(x+1-m,y+m),iso(x+1-m,y+1-m),iso(x+m,y+1-m)],cor);
// a caminhada usa o relógio, então quem deixa a aba em segundo plano não fica para trás
let relogioPassos=performance.now();
function andaTodos(){const t=performance.now(),dt=Math.min(60,(t-relogioPassos)/1000);relogioPassos=t;for(const p of Object.values(gente))anima(p,dt,p.vel||5);anima(cao,dt,3);if(npc)anima(npc,dt,3.2)}
setInterval(()=>{if(document.hidden)andaTodos()},500);
let npc=null,firmes=0;const nitidezMax=Math.min(devicePixelRatio||1,2);let teto2=nitidezMax;
function quadro(t){
  const bruto=t-antes,dt=Math.min(.1,bruto/1000);antes=t;
  // aparelho lento: diminui a nitidez sozinho
  if(bruto<500&&++contados){if(bruto>30)lentos++;if(contados>120){if(lentos>80&&nitidez>.75){teto2=nitidez;nitidez=Math.max(.75,nitidez-.35);firmes=0;tamanho()}
    else if(lentos<6&&nitidez<nitidezMax&&++firmes>(teto2<=nitidez+.36?12:4)){firmes=0;nitidez=Math.min(nitidezMax,nitidez+.35);tamanho()} // melhorou: volta a nitidez
    contados=lentos=0}}
  const eup=gente[eu],pessoas=Object.values(gente);
  for(const p of pessoas){const andava=p.rota.length;if(andava&&Math.random()<dt*7)poeira(p)}
  andaTodos();
  if(eup){Z=(L<700?1.25:1.7)*zoom;const[x,y]=iso(eup.vx+.5,eup.vy+.5,18),f=Math.min(1,dt*7);cam.x+=(x-cam.x)*f;cam.y+=(y-cam.y)*f;
    if(eup.rota.length){olhar.x*=1-f*.6;olhar.y*=1-f*.6}}
  else{Z=Math.max(L/1150,A/620);cam.x=Math.sin(t/9000)*60-(L>900?170:0);cam.y=230+Math.cos(t/11000)*25}
  tremor*=Math.pow(.02,dt);vis={x:cam.x+olhar.x+Math.sin(t/17)*tremor,y:cam.y+olhar.y+Math.cos(t/13)*tremor};
  const cena=()=>g.setTransform(Z*D,0,0,Z*D,(L/2-vis.x*Z)*D,(A/2-vis.y*Z)*D);
  g.setTransform(D,0,0,D,0,0);g.fillStyle=GRAMA;g.fillRect(0,0,L,A);cena();
  desenhaChao();
  if(eup){if(mira&&!alvoChao)losango(...mira,'rgba(255,255,255,.22)',.05);
    if(alvoChao&&eup.rota.length){const m=.08+Math.abs(Math.sin(t/180))*.12;losango(...alvoChao,'rgba(240,203,91,.75)',m);losango(...alvoChao,'rgba(255,255,255,.35)',m+.12)}else alvoChao=null}
  chaoVivo(t);
  const lista=itens.filter(i=>naTela(i.x,i.y));
  for(const p of pessoas)if(naTela(p.vx,p.vy))lista.push({k:p.vx+p.vy+.05,f:()=>boneco(p)});
  lista.push({k:cao.vx+cao.vy+.03,f:()=>bicho('caramelo',cao.vx,cao.vy,cao.rota.length)});
  for(const p of pessoas){if(!p.pet||p.pet==='nenhum')continue;const b=p.bicho||(p.bicho={x:p.vx,y:p.vy}),d=Math.hypot(p.vx-b.x,p.vy-b.y),andando=d>.9;
    if(andando){const f=Math.min(1,dt*4*(d-.8)/d);b.x+=(p.vx-b.x)*f;b.y+=(p.vy-b.y)*f}
    lista.push({k:b.x+b.y+.04,f:()=>bicho(p.pet,b.x,b.y,andando)})}
  vePredios(lista,eup);extraLista(lista);cenarioLista(lista,dt);missaoLista(lista,t);
  lista.sort((a,b)=>a.k-b.k).forEach(i=>i.f());
  extraCena(dt);noite(t);
  for(let i=bolas.length;i--;){const b=bolas[i],a=gente[b.de],d=gente[b.para],f=(t-b.t0)/600;
    if(!a||!d||f>=1){bolas.splice(i,1);if(d){d.emo='💥';d.emoAte=t+900}continue}
    const[x,y]=iso(a.vx+(d.vx-a.vx)*f+.5,a.vy+(d.vy-a.vy)*f+.5,28+Math.sin(f*Math.PI)*45);
    g.fillStyle='#fff';g.strokeStyle='#999';g.beginPath();g.arc(x,y,4,0,7);g.fill();g.stroke()}
  particulas(dt);
  if(npc)rotulo('Prefeito',...iso(npc.vx+.5,npc.vy+.5,60),'#2456c9','#fff');
  if(eu){const[x,y]=iso(cao.vx+.5,cao.vy+.5,30);if(naTela(cao.vx,cao.vy)&&!pessoas.some(p=>Math.hypot(p.vx-cao.vx,p.vy-cao.vy)<2.2)&&teto<.5)rotulo(t<cao.sonoAte?'Marylu 💤':t<cao.amorAte?'Marylu ❤️':'Marylu',x,y,'rgba(20,35,28,.55)','#fff')}
  const ocupado=[];
  for(const p of pessoas.sort((a,b)=>(b.id===eu)-(a.id===eu)||b.vx+b.vy-a.vx-a.vy)){if(teto>.5&&MAPA.dentro(Math.round(p.vx),Math.round(p.vy)))continue;let[x,y]=iso(p.vx+.5,p.vy+.5,sentado(p)?52:p.moto?68:59);
    // nomes não ficam um em cima do outro
    const alt=16*(1+!!p.status+(p.titulo&&p.titulo!=='nenhum'?1:0)),lg=p.nome.length*3.6+20;for(let i=0;i<8;i++){const c=ocupado.find(o=>Math.abs(o.x-x)<(o.l+lg)&&y>o.y-o.a&&y-alt<o.y);if(!c)break;y=c.y-c.a-1}ocupado.push({x,y,a:alt,l:lg});
    if(p.status){pilula(p.status,x,y,'#dbe7ff','#123');y-=16}
    if(p.titulo&&p.titulo!=='nenhum'){pilula(p.titulo,x,y,'#f0cb5b','#3d3004');y-=16}
    pilula(MAPA.nivel(p.pontos||0)+' · '+p.nome,x,y,p.id===eu?'#2f6b45':'rgba(20,35,28,.82)','#fff','600 ');
    if(p.emo&&t<p.emoAte){g.font='20px sans-serif';g.textAlign='center';g.fillText(p.emo,x+26,y+12-Math.sin(t/150)*3)}
    if(p.fala&&t<p.ate)balao(p.fala,x,y-13);else if(t<p.digitaAte)balao('.'.repeat(1+(t/300|0)%3),x,y-13)}
  missaoCena(t);
  // cantos levemente escuros dão profundidade
  g.setTransform(D,0,0,D,0,0);const v=g.createRadialGradient(L/2,A/2,Math.min(L,A)*.45,L/2,A/2,Math.hypot(L,A)*.6);v.addColorStop(0,'rgba(8,25,18,0)');v.addColorStop(1,'rgba(8,25,18,.38)');g.fillStyle=v;g.fillRect(0,0,L,A);extraHud(t);
  if($('entrar').style.display!=='none')previa();
  requestAnimationFrame(quadro)}

// ---------- luz: segue o relógio, ou fica fixa ----------
let luz=0;$('bLuz').onclick=()=>{luz=(luz+1)%3;$('bLuz').textContent=['🕒','☀️','🌙'][luz];$('bLuz').title='Luz: '+['automática','dia','noite'][luz]};
const escuridao=()=>{const d=new Date(),h=d.getHours()+d.getMinutes()/60;return luz===1?0:luz===2?1:h<5||h>=19?1:h<7?(7-h)/2:h>=17?(h-17)/2:0};
function brilho(a,b,r,cor,f){const d=g.createRadialGradient(a,b,0,a,b,r);d.addColorStop(0,`rgba(${cor},${f})`);d.addColorStop(1,`rgba(${cor},0)`);g.fillStyle=d;g.fillRect(a-r,b-r,r*2,r*2)}
function noite(t){const apagao=mundo.ev?.tipo==='luz',e=Math.max(escuridao(),mundo.chuva?.22:0);if(!e&&!apagao)return;
  if(apagao){const m=g.getTransform();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';g.fillStyle='#232a4a';g.fillRect(0,0,c.width,c.height);g.setTransform(m);g.globalCompositeOperation='lighter';
    for(const p of Object.values(gente))brilho(...iso(p.vx+.5,p.vy+.5,8),95,'255,235,180',.38);g.globalCompositeOperation='source-over';return}
  const m=g.getTransform();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';g.fillStyle=`rgb(${255-190*e|0},${255-175*e|0},${255-105*e|0})`;g.fillRect(0,0,c.width,c.height);g.setTransform(m);
  g.globalCompositeOperation='lighter';
  for(const[x,y,r]of[[20,5,120],[26,5,120],[20,12,120],[26,12,120],[19,21,80],[26,21,80],[7,8,115],[7,17,125],[3,2,55],[10,2,55],[-5,23,70],[-41,11,70],[-19,42,90],[39,1,120],[-26,-2,110],[-25,19,110]])if(naTela(x,y,r))brilho(...iso(x,y,14),r,'255,185,95',.2*e);
  for(const o of MAPA.objs)if(o.t==='mesa'&&naTela(o.x,o.y))brilho(...iso(o.x+.8,o.y+.6,20),20,'120,190,255',.2*e);
  luzesRua(e);g.globalCompositeOperation='source-over'}

// ---------- faíscas, confete e pontos subindo ----------
const partes=[];
const poeira=p=>partes.push({x:p.vx+.5+Math.random()*.2,y:p.vy+.6,z:1,vz:9,vx:0,vy:0,v:.45,m:.45,r:2.2,cor:'rgba(255,255,255,.5)'});
function confete(x,y,n=46){for(let i=0;i<n;i++)partes.push({x,y,z:40,vx:(Math.random()-.5)*5,vy:(Math.random()-.5)*5,vz:50+Math.random()*70,g:130,v:1.8,m:1.8,q:1,r:2+Math.random()*2,cor:['#e63946','#f0cb5b','#2f86b8','#3fa34d','#fff'][i%5]})}
const flutua=(x,y,txt,cor='#f0cb5b')=>partes.push({x,y,z:66,vx:0,vy:0,vz:20,v:1.5,m:1.5,txt,cor});
function particulas(dt){for(let i=partes.length;i--;){const p=partes[i];p.v-=dt;if(p.v<=0){partes.splice(i,1);continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.g){p.vz-=p.g*dt;if(p.z<0){p.z=0;p.vx=p.vy=p.vz=0}}
  const[a,b]=iso(p.x,p.y,p.z);g.globalAlpha=Math.min(1,p.v/p.m*1.6);
  if(p.txt){g.font='800 15px ui-rounded,"Segoe UI",sans-serif';g.textAlign='center';g.lineWidth=3.5;g.lineJoin='round';g.strokeStyle='#17352a';g.strokeText(p.txt,a,b);g.fillStyle=p.cor;g.fillText(p.txt,a,b)}
  else{g.fillStyle=p.cor;if(p.q)g.fillRect(a,b,p.r,p.r*(.4+Math.abs(Math.sin(p.v*9))));else{g.beginPath();g.arc(a,b,p.r*(1.5-p.v/p.m),0,7);g.fill()}}}
  g.globalAlpha=1}

// ---------- toque, mouse e teclado ----------
const bolas=[],mudaZoom=f=>zoom=Math.min(2.2,Math.max(.5,zoom*f));
c.onwheel=e=>{e.preventDefault();mudaZoom(e.deltaY<0?1.1:.9)};
const manda=m=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(m))};
let tarefa='',pegar=false;const eup=()=>gente[eu];
const vizinho=(x,y)=>[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].find(n=>MAPA.livre(...n));
setInterval(()=>{const p=eup();if(!p||p.rota.length)return;
  if(tarefa==='tapa'&&p.vx===22&&p.vy===15){manda({t:'tapa'});tarefa=''}
  if(tarefa==='carinho'&&Math.hypot(p.vx-cao.vx,p.vy-cao.vy)<=3){manda({t:'carinho'});tarefa=''}
  if(pegar&&p.vx===2&&p.vy===7){pegar=false;manda({t:'cafe'})}},200);
const noMundo=e=>[(e.clientX-L/2)/Z+vis.x,(e.clientY-A/2)/Z+vis.y],noChao=([x,y])=>[Math.floor(x/TW+y/TH),Math.floor(y/TH-x/TW)];
const dedos=new Map();let arrasto=0,pinca=0;
c.onpointerdown=e=>{document.activeElement.blur?.();c.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===1)arrasto=0;else{arrasto=99;pinca=0}};
c.onpointermove=e=>{const d=dedos.get(e.pointerId);if(!d){const q=noChao(noMundo(e));mira=MAPA.livre(...q)||MAPA.assento(...q)?q:null;return}
  const dx=e.clientX-d[0],dy=e.clientY-d[1];d[0]=e.clientX;d[1]=e.clientY;if(!eu)return;
  if(dedos.size===2){const[a,b]=[...dedos.values()],n=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinca)mudaZoom(n/pinca);pinca=n;return}
  arrasto+=Math.hypot(dx,dy);if(arrasto>10){olhar.x=Math.max(-900,Math.min(900,olhar.x-dx/Z));olhar.y=Math.max(-600,Math.min(600,olhar.y-dy/Z))}};
c.onpointercancel=e=>dedos.delete(e.pointerId);
c.onpointerup=e=>{if(!dedos.delete(e.pointerId))return;if(e.pointerType==='touch')mira=null;if(arrasto<=10&&eu&&e.button===0)clica(e)};
const irPara=(x,y)=>{alvoChao=[x,y];manda({t:'ir',x,y})};
function clica(e){const[x,y]=noMundo(e);
  $('menu').style.display='none';$('emos').classList.remove('sim');
  const acerta=(px,py,alto)=>{const[a,b]=iso(px+.5,py+.5);return Math.abs(x-a)<12&&y<b+7&&y>b-alto};
  // 1) em um colega: abre o menu
  const outro=Object.values(gente).find(p=>p.id!==eu&&acerta(p.vx,p.vy,44));
  if(outro)return menu(outro,e.clientX,e.clientY);
  if(aberto&&!['turno','quadro','escolha'].includes(aberto))return fecha(); // clicar fora fecha o painel
  if(naMini(e))return painelMapa();
  if(missaoClique(acerta))return;
  if(extraClique(acerta,x,y,e))return;
  if(acerta(cao.vx,cao.vy,24)){tarefa='carinho';const v=vizinho(Math.round(cao.vx),Math.round(cao.vy));return v&&irPara(...v)}
  if(acerta(23,15,28)){tarefa='tapa';if(Math.round(eup().vx)===22&&Math.round(eup().vy)===15)return;return irPara(22,15)}
  tarefa='';
  // 2) no desenho de uma cadeira: senta
  for(const o of MAPA.objs){if(o.t==='cadeira'&&acerta(o.x,o.y,22))return irPara(o.x,o.y);
    if(o.t==='banco')for(let i=0;i<o.w;i++)if(acerta(o.x+i,o.y,20))return irPara(o.x+i,o.y);
    if(o.t==='cafeteira'&&acerta(o.x,o.y,32)){pegar=true;return irPara(2,7)}}
  const q=noChao([x,y]);pegar=false;if(MAPA.livre(...q)||MAPA.assento(...q))irPara(...q)}
const TECLAS={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]},apertadas=[];
const digitando=()=>/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName);
addEventListener('keydown',e=>{if(e.key==='Escape'){fecha();fechaVisual();$('menu').style.display='none';document.activeElement.blur?.();return}
  if(!eu||digitando()||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Enter'&&!aberto&&document.activeElement===document.body){e.preventDefault();$('texto').focus();return}
  const k=e.key.length===1?e.key.toLowerCase():e.key;if(TECLAS[k]&&!aberto){e.preventDefault();if(!apertadas.includes(k)){apertadas.unshift(k);anda()}}});
addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key,i=apertadas.indexOf(k);if(i>=0)apertadas.splice(i,1)});
addEventListener('blur',()=>apertadas.length=0);
function anda(){const p=eup(),d=TECLAS[apertadas[0]];if(!p||!d)return;let x=Math.round(p.vx),y=Math.round(p.vy),n=0;
  while(n<2&&MAPA.livre(x+d[0],y+d[1])){x+=d[0];y+=d[1];n++}
  if(n&&(x!==p.x||y!==p.y)){tarefa='';pegar=false;alvoChao=null;manda({t:'ir',x,y})}}
setInterval(anda,110);

function menu(o,px,py){const m=$('menu');m.innerHTML='<b></b>';m.firstChild.textContent=o.nome;
  const eup=gente[eu];
  for(const[a,txt]of[['toca','🙏 Toca aqui'],['bolinha','📄 Bolinha de papel'],['cafe','☕ Dar meu café']]){
    if(a==='cafe'&&!eup.copo)continue;
    const b=document.createElement('button');b.textContent=txt;m.append(b);
    b.onclick=()=>{m.style.display='none';if(a==='toca'&&Math.hypot(o.x-eup.x,o.y-eup.y)>2){aviso('Chegue mais perto de '+o.nome);return}manda({t:'acao',a,alvo:o.id})}}
  menuExtra(m,o);
  m.style.display='flex';m.style.left=Math.min(px,innerWidth-190)+'px';m.style.top=Math.min(py,innerHeight-160)+'px'}
function aviso(txt){const l=document.createElement('div');l.textContent=txt;$('log').append(l);if($('log').children.length>7)$('log').firstChild.remove()}

// ---------- tela de entrada e visual ----------
const novo=p=>gente[p.id]={...p,vx:p.x,vy:p.y,rota:[]};
const nomes={cor:'Cor da roupa',calca:'Cor da calça ou saia',pele:'Pele',tinta:'Cor do cabelo',cabelo:'Cabelo',roupa:'Roupa',rosto:'Rosto',chapeu:'Na cabeça',extra:'Acessório',mao:'Na mão',pet:'Bichinho',titulo:'Título'};
const bonito={bone:'Boné',cracha:'Crachá',oculos:'Óculos','oculos e barba':'Óculos e barba',rabo:'Rabo de cavalo',boto:'Boto-cor-de-rosa',escuros:'Óculos escuros',flores:'Coroa de flores',chef:'Chapéu de chef',capa:'Capa de herói',tranca:'Trança',palha:'Chapéu de palha'};
const PELES=['#f1c8a5','#d9a577','#a8714a','#6e4730'],ABAS={Corpo:['pele','cabelo','tinta','rosto'],Roupa:['roupa','cor','calca','chapeu'],Extras:['extra','mao','pet','titulo']};
const lembra=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
let salvo={};try{salvo=JSON.parse(lembra('semap'))||{}}catch{}
let conta={pontos:0,saldo:0,itens:[]};try{conta={...conta,...JSON.parse(lembra('semapConta'))}}catch{}
let meusPontos=conta.pontos;
const preso=(k,v)=>MAPA.nivel(meusPontos)<(MAPA.trava[k]?.[v]||1)?'🔒 nível '+MAPA.trava[k][v]:Object.hasOwn(MAPA.loja,v)&&!conta.itens.includes(v)?'🛒 '+MAPA.loja[v][2]:'';
{const l=document.createElement('label'),n=document.createElement('input');l.textContent='Seu nome';Object.assign(n,{id:'nome',maxLength:14,required:true,value:salvo.nome||'',autocomplete:'off'});l.append(n);$('campoNome').append(l);
 $('campoNome').append(Object.assign(document.createElement('label'),{textContent:'Seu PIN (4 a 8 números)',htmlFor:'pin'}),Object.assign(document.createElement('input'),{id:'pin',type:'password',inputMode:'numeric',pattern:'[0-9]{4,8}',maxLength:8,required:true,title:'Crie um PIN de 4 a 8 números. Ele protege seu nome e seus pontos.',autocomplete:'off'}))}
const pintores=[];
for(const[aba,lista]of Object.entries(ABAS)){
  const b=document.createElement('button');b.type='button';b.textContent=aba;b.setAttribute('role','tab');$('abas').append(b);
  b.onclick=()=>{for(const x of $('abas').children)x.setAttribute('aria-selected',x===b);for(const x of $('campos').children)x.hidden=x.dataset.aba!==aba};
  for(const k of lista){const d=document.createElement('div');d.className='campo';d.dataset.aba=aba;const t=document.createElement('span');t.textContent=nomes[k];d.append(t);$('campos').append(d);
    const op=k==='pele'?PELES:MAPA.opcoes[k];let el;
    if(!op){el=document.createElement('input');el.type='color';el.value=salvo[k]||MAPA.cores[k];el.setAttribute('aria-label',nomes[k]);el.id=k;d.append(el);continue}
    el=document.createElement('select');for(const v of op)el.add(new Option(v,v));el.id=k;el.value=op.includes(salvo[k])?salvo[k]:k==='pele'?MAPA.cores.pele:op[0];
    const f=document.createElement('div');f.className='fichas';d.append(el,f);
    const pinta=()=>{f.innerHTML='';for(const v of op){const x=document.createElement('button'),nao=preso(k,v);x.type='button';
      if(nao&&el.value===v)el.value=op[0];
      if(k==='pele'){x.className='pele';x.style.background=v;x.setAttribute('aria-label','Tom de pele '+(op.indexOf(v)+1))}else x.textContent=(bonito[v]||v[0].toUpperCase()+v.slice(1))+(nao?' '+nao:'');
      x.disabled=!!nao;x.classList.toggle('sim',el.value===v);x.onclick=()=>{el.value=v;pinta()};f.append(x)}};pinta();pintores.push(pinta)}}
$('abas').firstChild.click();
$('sorteia').onclick=()=>{for(const k of Object.values(ABAS).flat()){const el=$(k);if(k==='titulo')continue;
  if(el.type==='color')el.value=k==='tinta'?['#2a1c14','#5b3a1e','#c99a3f','#8c2f1b','#7b2cbf','#dddddd'][Math.random()*6|0]:'#'+(Math.random()*0xffffff|0).toString(16).padStart(6,'0');
  else{const l=[...el.options].map(o=>o.value).filter(v=>!preso(k,v));el.value=l[Math.random()*l.length|0]}}pintores.forEach(f=>f())};
const meuVisual=()=>Object.fromEntries([...Object.keys(MAPA.cores),...Object.keys(MAPA.opcoes)].map(k=>[k,$(k).value]));
function previa(){const tela=g,x=$('previa').getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,320,400);x.setTransform(4.3,0,0,4.3,150,310);g=x;
  const v=meuVisual(),p={...v,vx:0,vy:0,rota:[],costas:false};boneco(p);if(v.pet!=='nenhum')bicho(v.pet,.9,-.4,false);g=tela}
const guarda=()=>lembra('semap',JSON.stringify({nome:$('nome').value,...meuVisual()}));
let visualAntes=null;
const fechaVisual=()=>{if(!eu||$('entrar').style.display==='none')return;for(const k in visualAntes||{})$(k).value=visualAntes[k];$('entrar').style.display='none'};
$('cancela').onclick=fechaVisual;
$('bRoupa').onclick=()=>{if($('entrar').style.display!=='none')return fechaVisual();fecha();visualAntes=meuVisual();$('entrar').style.display='flex';pintores.forEach(f=>f())};

// ---------- conexão, com volta automática se cair ----------
let tentativa=0,recusado=false,volta=0;
$('entrar').onsubmit=e=>{e.preventDefault();guarda();if(eu){manda({t:'visual',...meuVisual()});$('entrar').style.display='none';return}clearTimeout(volta);conecta()};
function conecta(){if(ws&&ws.readyState<2)return;recusado=false;$('erro').textContent='';$('ok').disabled=true;$('ok').textContent='Conectando...';
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);
  ws.onopen=()=>manda({t:'entrar',nome:$('nome').value,...meuVisual(),mesa:minhaMesa,senha:$('senha').value,pin:$('pin').value,ficha:lembra('semapFicha9')||''});
  ws.onmessage=ev=>recebe(JSON.parse(ev.data));
  ws.onclose=()=>{const estava=eu;eu=0;$('ok').disabled=false;$('ok').textContent='Entrar';
    if(recusado||(!estava&&!tentativa)){if(!recusado)$('erro').textContent='Não conectou. Confira a internet e tente de novo.';mostraEntrada();return}
    tentativa++;aviso('Conexão caiu. Reconectando...');alerta('📡 Reconectando...');volta=setTimeout(conecta,Math.min(10000,1000*tentativa))}}
function mostraEntrada(){tentativa=0;alerta('');document.body.classList.remove('dentro');$('entrar').style.display='flex';$('campoNome').style.display='';$('senha').style.display='';$('cancela').style.display='none';fecha()}
function alerta(txt,bom){const a=$('alerta');if(a.textContent!==txt)a.textContent=txt;a.className=bom?'bom':'';a.style.display=txt?'block':'none'}
function recebe(m){
  if(m.t==='erro'){recusado=true;$('erro').textContent=m.erro;return}
  if(m.t==='oi'){for(const k in gente)delete gente[k];eu=m.id;m.gente.forEach(novo);tentativa=0;$('entrar').style.display='none';document.body.classList.add('dentro');$('campoNome').style.display='none';$('senha').style.display='none';$('cancela').style.display='';$('ok').disabled=false;$('ok').textContent='Salvar visual';$('sub').textContent='Mude seu visual quando quiser.';
    const[x,y]=iso(gente[eu].vx,gente[eu].vy);cam={x,y};olhar.x=olhar.y=0;travada=m.travada;Object.assign(cao,{vx:m.cao.x,vy:m.cao.y,rota:[]})}
  const p=gente[m.id],t=performance.now();
  extraMsg(m,p);missaoMsg(m,p);
  if(m.t==='chegou'&&m.p.id!==eu){novo(m.p);aviso(m.p.nome+' chegou 👋')}
  if(m.t==='saiu'){if(p)aviso(p.nome+' saiu');delete gente[m.id]}
  if(m.t==='nao'){aviso(m.motivo);tarefa='';pegar=false;alvoChao=null}
  if(m.t==='ir'&&p){if(m.id===eu&&!(m.x===2&&m.y===7))pegar=false;p.vel=m.v;p.rota=caminho([Math.round(p.vx),Math.round(p.vy)],[m.x,m.y]);p.x=m.x;p.y=m.y}
  if(m.t==='fala'&&p){p.fala=m.texto;p.ate=t+3500+m.texto.length*50;p.digitaAte=0;aviso(p.nome+': '+m.texto)}
  if(m.t==='cao')cao.rota=caminho([Math.round(cao.vx),Math.round(cao.vy)],[m.x,m.y]);
  if(m.t==='soneca')cao.sonoAte=t+4000;
  if(m.t==='carinho'&&p){cao.amorAte=t+3000;cao.sonoAte=0;flutua(cao.vx+.5,cao.vy+.5,'❤️');aviso(p.nome+' fez carinho em Marylu 🐶')}
  if(m.t==='impressora'){const era=travada;travada=m.travada;if(!era&&travada)aviso('🖨️ A impressora travou!');else if(p){tremor=5;aviso(travada?p.nome+' deu um tapa na impressora (faltam '+travada+')':p.nome+' consertou a impressora! 👏')}}
  if(m.t==='visual'&&p){Object.assign(p,m.v);p.bicho=null}
  if(m.t==='digitando'&&p)p.digitaAte=t+2000;
  if(m.t==='semcopo'&&p){p.copo=false;if(m.id===eu)aviso('Seu café acabou')}
  if(m.t==='moto'&&p)p.moto=m.v;
  if(m.t==='copo'&&p){p.copo=true;aviso(p.nome+' pegou um café ☕ e ficou mais rápido')}
  if(m.t==='acao'&&p){const o=gente[m.alvo];if(!o)return;
    if(m.a==='bolinha'){bolas.push({de:p.id,para:o.id,t0:t});aviso(p.nome+' jogou uma bolinha em '+o.nome)}
    if(m.a==='toca'){p.emo=o.emo='🙌';p.emoAte=o.emoAte=t+2000;confete((p.vx+o.vx)/2+.5,(p.vy+o.vy)/2+.5,14)}
    if(m.a==='cafe'){p.copo=false;o.copo=true;aviso(p.nome+' deu um café para '+o.nome)}}
  if(m.t==='emo'&&p){p.emo=m.e;p.emoAte=t+3000;if(m.e==='💃')p.dancaAte=t+4000;if(m.e==='🎉')confete(p.vx+.5,p.vy+.5)}}
for(const e of['👋','😂','❤️','☕','👍','💃','🎉','😴']){const b=document.createElement('button');b.type='button';b.textContent=e;b.onclick=()=>{manda({t:'emo',e});$('emos').classList.remove('sim')};$('emos').append(b)}
$('bEmo').onclick=()=>$('emos').classList.toggle('sim');
let ultimoDig=0;$('texto').oninput=()=>{if(performance.now()-ultimoDig>1500){ultimoDig=performance.now();manda({t:'digitando'})}};
$('chat').onsubmit=e=>{e.preventDefault();const v=$('texto').value.trim();if(v)manda({t:'fala',texto:v});$('texto').value='';$('texto').blur()};
