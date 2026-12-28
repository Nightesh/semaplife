// Cenário: pisos, rua, árvores, carros e enfeites fora do Natal
const GRAMA='#55803f';
const acaso=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const R0=-14,R1=46; // tamanho do terreno em volta
let chaoPronto=null;
function montaChao(){
  const S=2,w=(R1-R0)*TW,h=(R1-R0)*TH,cv=document.createElement('canvas'),velho=g;cv.width=w*S;cv.height=h*S;g=cv.getContext('2d');g.scale(S,S);g.translate(w/2,-R0*TH);
  const q=(x,y,w,d,cor)=>poli([iso(x,y),iso(x+w,y),iso(x+w,y+d),iso(x,y+d)],cor);
  const linha=(x,y,a,b,cor,l=.6)=>{g.strokeStyle=cor;g.lineWidth=l;g.beginPath();g.moveTo(...iso(x,y));g.lineTo(...iso(a,b));g.stroke()};
  q(R0,R0,R1-R0,R1-R0,GRAMA);
  // gramado com manchas e capim, sumindo na borda
  for(let x=R0+1;x<R1-1;x++)for(let y=R0+1;y<R1-1;y++){const r=acaso(x,y),borda=Math.min(1,Math.min(x-R0,y-R0,R1-x,R1-y)/6);
    if(r>.5){const[a,b]=iso(x+.5,y+.5);g.fillStyle=r>.75?`rgba(120,165,80,${.3*borda})`:`rgba(40,80,35,${.22*borda})`;g.beginPath();g.ellipse(a,b,14+r*12,7+r*6,0,0,7);g.fill()}
    for(let i=0;i<2;i++){const[a,b]=iso(x+acaso(x+i,y*3),y+acaso(y+i,x*5));g.strokeStyle=`rgba(150,190,95,${.55*borda})`;g.lineWidth=.8;g.beginPath();g.moveTo(a-1.5,b-3);g.lineTo(a,b);g.lineTo(a+1.5,b-3.5);g.stroke()}
    if(r>.965&&borda===1){const[a,b]=iso(x+.5,y+.5);g.fillStyle=r>.98?'#f0cb5b':'#f4e9ee';for(let i=0;i<4;i++)g.fillRect(a+acaso(i,x)*12-6,b+acaso(i,y)*6-3,1.6,1.6)}}
  // rua, meio-fio e calçada do outro lado
  q(R0,28,R1-R0,1,'#b9bab2');q(R0,28.85,R1-R0,.15,'#e6e3d6');q(R0,29,R1-R0,5,'#4b4f54');q(R0,34,R1-R0,.15,'#e6e3d6');q(R0,34.15,R1-R0,1.2,'#b9bab2');
  for(let x=R0;x<R1;x+=2){q(x,31.44,1.1,.12,'#f0cb5b');linha(x,28,x,28.85,'rgba(0,0,0,.12)');linha(x,34.15,x,35.35,'rgba(0,0,0,.12)')}
  for(let i=0;i<7;i++)q(17.6+i*.62,29.2,.36,4.6,'#e9e9e4');
  for(let i=0;i<260;i++){const x=R0+acaso(i,1)*(R1-R0),y=29+acaso(i,2)*5;q(x,y,.12,.12,i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.12)')}
  // sombra dos prédios no gramado
  q(30,.6,1.1,24.4,'rgba(20,40,20,.28)');
  // pisos
  for(const[k,cor]of Object.entries(MAPA.chao)){const[x,y]=k.split(',').map(Number),r=acaso(x,y),par=(x+y)%2;
    if(cor==='#8f938f'){q(x,y,1,1,tom(cor,1.02+r*.07));linha(x,y,x+1,y,'rgba(0,0,0,.13)');linha(x,y,x,y+1,'rgba(0,0,0,.13)');if(r>.8)q(x+.2,y+.5,.35,.08,'rgba(0,0,0,.09)')}
    else if(cor==='#a89078'){for(let i=0;i<3;i++){q(x,y+i/3,1,1/3,tom('#b08a62',.93+acaso(x>>1,y*3+i)*.16));linha(x,y+i/3,x+1,y+i/3,'rgba(60,35,15,.3)',.5)}if((x+y*2)%3===0)linha(x,y,x,y+.33,'rgba(60,35,15,.4)',.5)}
    else if(cor==='#e6e6e0')q(x,y,1,1,par?'#f1efe6':'#a9c7b4');
    else if(cor==='#cfe0e4'){for(let i=0;i<4;i++)q(x+(i&1)/2,y+(i>>1)/2,.5,.5,(i===0||i===3)?'#dcebee':'#bcd6dd')}
    else if(cor==='#b39c7c')q(x,y,1,1,tom('#4a7a63',.97+r*.06));
    else{q(x,y,1,1,tom('#d8c5a8',par?1.03:.985));linha(x,y,x+1,y,'rgba(120,90,55,.25)',.6);linha(x,y,x,y+1,'rgba(120,90,55,.25)',.6);linha(x+.2,y+.3,x+.45,y+.05,'rgba(255,255,255,.35)',.8)}}
  // corredor do salão, tapete da recepção e do chefe
  q(22.1,3.2,2.8,11.6,'#2f6b45');q(22.2,3.3,2.6,11.4,'#f0cb5b');q(22.28,3.38,2.44,11.24,'#3b7d54');
  q(19.4,20.2,2.6,2.6,'#2f86b8');q(19.52,20.32,2.36,2.36,'#fbf8f0');q(19.62,20.42,2.16,2.16,'#2a77a6');
  {const[a,b]=iso(20.7,21.5);g.save();g.translate(a,b);g.transform(1,.5,-1,.5,0,0);g.font='bold 8px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText('SEMAP',0,3);g.restore()}
  for(const[x,y]of[[10.2,24.9],[4,24.9],[19,24.9]].slice(1))q(x+.1,y,1.8,.7,'#6b5140');
  // sol entrando pelas janelas
  for(const[x,y]of[[18,3],[18,8],[25,3],[25,8],[25,13],[3,14],[6,20],[4,6],[8,9]])poli([iso(x,y),iso(x+1.6,y),iso(x+3,y+2.2),iso(x+1.4,y+2.2)],'rgba(255,240,180,.16)');
  // sombra de contato de móveis e paredes
  for(const o of MAPA.objs){if(o.t==='parede'){q(o.x+o.w,o.y,.35,o.d,'rgba(30,20,10,.2)');q(o.x,o.y+o.d,o.w,.35,'rgba(30,20,10,.2)');continue}
    if(o.t==='cadeira'){const[a,b]=iso(o.x+.5,o.y+.5);g.fillStyle='rgba(30,20,10,.2)';g.beginPath();g.ellipse(a,b,10,5,0,0,7);g.fill();continue}
    q(o.x,o.y,o.w+.28,o.d+.24,'rgba(30,20,10,.13)');q(o.x,o.y,o.w+.14,o.d+.12,'rgba(30,20,10,.16)')}
  g=velho;chaoPronto={cv,x:-w/2,y:R0*TH,w,h}}
function desenhaChao(){if(!chaoPronto)montaChao();const p=chaoPronto;g.drawImage(p.cv,p.x,p.y,p.w,p.h)}
function chaoVivo(){if(mundo.chuva){g.fillStyle='rgba(190,215,235,.16)';for(let i=0;i<14;i++){const x=R0+acaso(i,9)*50,y=28.3+acaso(i,4)*5;g.beginPath();g.ellipse(...iso(x,y),26,8,0,0,7);g.fill()}}}

// ---------- plantas e objetos novos ----------
const bola=(x,y,r,cor,rx=1.25)=>{g.fillStyle=cor;g.beginPath();g.ellipse(x,y,r*rx,r,0,0,7);g.fill()};
P.acai=o=>{const[a,b]=iso(o.x+.5,o.y+.5);bola(a+6,b+1,6,'rgba(20,40,20,.25)',2.2);
  for(const[dx,alt,inc]of[[-5,62,-7],[4,78,5],[0,50,2]]){const tx=a+dx+inc,ty=b-alt;g.strokeStyle='#8b7a62';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(a+dx*.5,b);g.quadraticCurveTo(a+dx,b-alt/2,tx,ty);g.stroke();
    g.fillStyle='#4b2a5a';g.beginPath();g.ellipse(tx+1,ty+5,2.6,4,0,0,7);g.fill();
    for(let i=0;i<9;i++){const an=-2.9+i*.36+(i%2)*.1,l=20+i%3*3,ex=tx+Math.cos(an)*l*1.05,ey=ty+Math.sin(an)*l*.55+7;g.strokeStyle=['#3d7a35','#56983f','#2f6530'][i%3];g.lineWidth=3;g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo(tx+Math.cos(an)*l*.6,ty+Math.sin(an)*l*.9-5,ex,ey);g.stroke()}}};
P.mangueira=o=>{const[a,b]=iso(o.x+.5,o.y+.5);bola(a+7,b+1,11,'rgba(20,40,20,.28)',2.4);g.fillStyle='#6a4a30';g.beginPath();g.moveTo(a-5,b+1);g.lineTo(a-3,b-30);g.lineTo(a+4,b-30);g.lineTo(a+5,b+1);g.fill();
  for(const[x,y,r,k]of[[0,-38,20,'#2c5a2c'],[-14,-42,14,'#336a31'],[15,-43,14,'#2f6330'],[0,-55,17,'#41803a'],[-8,-52,12,'#4d8f42'],[7,-60,10,'#63a54e'],[-3,-63,7,'#79b85c']])bola(a+x,b+y,r,k);
  for(const[x,y]of[[-13,-35],[10,-37],[2,-45],[17,-44]])bola(a+x,b+y,2.1,'#f0a93b',.9)};
P.arbusto=o=>{const[a,b]=iso(o.x+.5,o.y+.5);bola(a+3,b+1,5,'rgba(20,40,20,.25)',2.3);bola(a-5,b-5,6,'#2f6530');bola(a+5,b-5,6.5,'#3a7636');bola(a,b-9,7,'#4d8f42');for(const[x,y]of[[-5,-8],[4,-10],[0,-4],[7,-5]])bola(a+x,b+y,1.3,'#e8527a',1)};
P.poste=o=>{caixa(o.x+.42,o.y+.42,.16,.16,62,'#59635f');caixa(o.x+.42,o.y+.42,.16,.9,2,'#59635f',61);caixa(o.x+.38,o.y+1.05,.24,.32,3,'#fff3c4',58)};
P.banquinho=o=>{caixa(o.x+.1,o.y+.3,.12,.5,6,'#55585e');caixa(o.x+1.75,o.y+.3,.12,.5,6,'#55585e');caixa(o.x,o.y+.25,2,.6,2,'#a8703e',6);caixa(o.x,o.y+.2,2,.1,8,'#8f5c30',8)};
if(!NATAL){ // fora de dezembro, as árvores viram vasos e o Papai Noel vira bebedouro
  P.arvore=o=>{caixa(o.x+.28,o.y+.28,.44,.44,11,'#e9e6df');const[a,b]=iso(o.x+.5,o.y+.5,12);for(let i=0;i<8;i++){const n=-2.8+i*.36;g.strokeStyle=i%2?'#3a7f3f':'#57a04c';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+Math.cos(n)*7,b-18,a+Math.cos(n)*15,b-16+Math.sin(n)*13);g.stroke()}};
  P.noel=o=>{caixa(o.x+.25,o.y+.25,.5,.5,20,'#f4f6f7');caixa(o.x+.32,o.y+.32,.36,.36,13,'#8cc9ea',20);caixa(o.x+.42,o.y+.76,.16,.04,2,'#2f86b8',14)}}
P.cachorro=()=>{};

const fixos=[];
const poe=(t,x,y,w=1,alto=112)=>fixos.push({x,y,k:x+y+(w-1)/2,f:()=>carimbo(t,{t,x,y,w,d:1},alto)});
for(const[x,y]of[[-3,1],[-4,7],[-3,14],[-4,21],[2,-3],[9,-4],[20,-4],[27,-3],[33,-2],[35,5],[35,20],[-9,-6],[-8,12],[-10,24],[14,-8],[39,13],[40,25],[-8,37],[12,38],[33,38]])poe('mangueira',x,y);
for(const[x,y]of[[-3,4],[-3,18],[-6,10],[5,-3],[15,-3],[24,-4],[36,9],[37,17],[37,1],[-7,2],[-11,18],[30,-7],[0,-8],[38,20],[2,37],[22,37],[41,37]])poe('acai',x,y);
for(const[x,y]of[[-2,2],[-2,6],[-2,11],[-2,16],[-2,20],[-2,24],[3,-2],[7,-2],[12,-2],[18,-2],[23,-2],[31,2],[31.6,7],[31.6,12],[31.6,18],[31.6,23],[5,36],[17,36],[28,36],[-5,36]])poe('arbusto',x,y);
const POSTES=[[-6,27.6],[5,27.6],[16,27.6],[27,27.6],[37,27.6]];for(const[x,y]of POSTES)poe('poste',x,y);
poe('banquinho',1,25,2);

// ---------- trânsito na rua ----------
const carros=[];let proxCarro=1.5;
function carro(o){const{x,y,m,cor}=o,frente=o.v>0,tam=m==='onibus'?4.2:m==='moto'?1.2:2.2;
  const[a,b]=iso(x+tam/2,y+.55);g.fillStyle='rgba(0,0,0,.28)';poli([iso(x-.05,y+.05),iso(x+tam+.15,y+.05),iso(x+tam+.15,y+1.1),iso(x-.05,y+1.1)],'rgba(0,0,0,.25)');
  if(m==='moto'){caixa(x+.05,y+.4,.3,.14,7,'#1c1e22');caixa(x+.85,y+.4,.3,.14,7,'#1c1e22');caixa(x+.2,y+.36,.75,.22,5,cor,5);caixa(x+.4,y+.32,.28,.3,13,'#f0cb5b',9);caixa(x+.44,y+.34,.24,.26,8,'#e63946',22);return}
  for(const dx of[.25,tam-.65])caixa(x+dx,y+.86,.42,.12,6,'#1c1e22');
  if(m==='onibus'){caixa(x,y+.05,tam,.9,9,cor,3);caixa(x,y+.05,tam,.9,10,'#2c3e4c',12);for(let i=0;i<6;i++)caixa(x+.12+i*.7,y+.95,.52,.01,7,'#a9d4ea',13.5);caixa(x,y+.05,tam,.9,3,'#f4f1e6',22)}
  else{caixa(x,y+.08,tam,.84,7,cor,3);caixa(x+(frente?.4:.55),y+.14,1.25,.72,7,'#2c3e4c',10);caixa(x+(frente?.47:.62),y+.86,.5,.01,5,'#a9d4ea',11);caixa(x+(frente?1.05:1.2),y+.86,.5,.01,5,'#a9d4ea',11);caixa(x+(frente?.45:.6),y+.16,1.15,.68,1.5,cor,17)}
  const fx=frente?x+tam:x;for(const dy of[.15,.7])caixa(fx-.03,y+dy,.06,.18,2.5,frente?'#fff6cf':'#fff6cf',6)}
function cenarioLista(l,dt){
  for(const o of fixos)if(naTela(o.x,o.y,130))l.push(o);
  proxCarro-=dt;if(proxCarro<0&&carros.length<5){proxCarro=2.5+Math.random()*5;const ida=Math.random()<.5,s=Math.random(),m=s<.14?'onibus':s<.42?'moto':'carro';
    if(!carros.some(q=>(q.v>0)===ida&&(ida?q.x<R0+8:q.x>R1-10)))carros.push({x:ida?R0:R1-4,y:ida?32.2:29.7,v:(ida?1:-1)*(m==='onibus'?4.5:6),m,cor:m==='onibus'?'#2f86b8':['#c8433a','#f4f1e6','#6d757d','#2f6b45','#e0a92e','#2b2f38'][Math.random()*6|0]})}
  for(let i=carros.length;i--;){const o=carros[i];o.x+=o.v*dt;if(o.x<R0-1||o.x>R1-3){carros.splice(i,1);continue}
    const a=Math.min(1,(o.x-R0)/3,(R1-3-o.x)/3);if(naTela(o.x,o.y,140))l.push({k:o.x+o.y+1,f:()=>{g.globalAlpha=Math.max(0,a);carro(o);g.globalAlpha=1}})}}
function luzesRua(e){for(const[x,y]of POSTES)if(naTela(x,y,140)){brilho(...iso(x+.5,y+1.2,58),16,'255,235,170',.8*e);brilho(...iso(x+.5,y+1.6),75,'255,205,120',.36*e)}
  for(const o of carros){const x=o.v>0?o.x+(o.m==='onibus'?5.2:3.2):o.x-1;brilho(...iso(x,o.y+.5),34,'255,240,190',.5*e)}
  if(NATAL)for(const o of MAPA.objs)if(o.t==='arvore')brilho(...iso(o.x+.5,o.y+.5,28),34,'255,215,120',.35*e)}
