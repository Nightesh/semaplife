// Cenário: pisos, ruas, prédios do bairro, plantas, carros e a bola
const GRAMA='#55803f';
const acaso=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
// ---------- chão, pintado em blocos só quando aparece na tela ----------
const BL=448,blocos=new Map();
function pintaBloco(cx,cy){
  const S=2,cv=document.createElement('canvas'),velho=g,rx=cx*BL,ry=cy*BL;cv.width=cv.height=BL*S;g=cv.getContext('2d');g.scale(S,S);g.translate(-rx,-ry);
  const ve=(pts,f=4)=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,y]of pts){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}return b>rx-f&&a<rx+BL+f&&d>ry-f&&c<ry+BL+f};
  const q=(x,y,w,d,cor)=>{const p=[iso(x,y),iso(x+w,y),iso(x+w,y+d),iso(x,y+d)];if(ve(p))poli(p,cor)};
  const linha=(x,y,a,b,cor,l=.6)=>{const p=[iso(x,y),iso(a,b)];if(!ve(p))return;g.strokeStyle=cor;g.lineWidth=l;g.beginPath();g.moveTo(...p[0]);g.lineTo(...p[1]);g.stroke()};
  const roda=(x,y,r,cor,l)=>{const[a,b]=iso(x,y);g.strokeStyle=cor;g.lineWidth=l;g.beginPath();g.ellipse(a,b,r*22.6,r*11.3,0,0,7);g.stroke()};
  const escreve=(txt,x,y,eixo,tam,cor)=>{const[a,b]=iso(x,y);g.save();g.translate(a,b);eixo==='x'?g.transform(1,.5,-1,.5,0,0):g.transform(1,-.5,1,.5,0,0);g.font=`bold ${tam}px sans-serif`;g.textAlign='center';g.fillStyle=cor;g.fillText(txt,0,tam*.35);g.restore()};
  g.fillStyle=GRAMA;g.fillRect(rx,ry,BL,BL);
  // gramado
  for(let v=Math.floor(ry/8)-3;v<=(ry+BL)/8+3;v++)for(let u=Math.floor(rx/16)-2;u<=(rx+BL)/16+2;u++){if((u+v)&1)continue;const x=(u+v)/2,y=(v-u)/2,r=acaso(x,y);
    if(r>.5){const[a,b]=iso(x+.5,y+.5);g.fillStyle=r>.75?'rgba(120,165,80,.3)':'rgba(40,80,35,.22)';g.beginPath();g.ellipse(a,b,14+r*12,7+r*6,0,0,7);g.fill()}
    for(let i=0;i<2;i++){const[a,b]=iso(x+acaso(x+i,y*3),y+acaso(y+i,x*5));g.strokeStyle='rgba(150,190,95,.5)';g.lineWidth=.8;g.beginPath();g.moveTo(a-1.5,b-3);g.lineTo(a,b);g.lineTo(a+1.5,b-3.5);g.stroke()}
    if(r>.965){const[a,b]=iso(x+.5,y+.5);g.fillStyle=r>.98?'#f0cb5b':'#f4e9ee';for(let i=0;i<4;i++)g.fillRect(a+acaso(i,x)*12-6,b+acaso(i,y)*6-3,1.6,1.6)}}
  // zonas do bairro
  for(const[t,x,y,w,d]of MAPA.zonas){
    if(t==='rua'){q(x-.14,y-.14,w+.28,d+.28,'#e6e3d6');q(x,y,w,d,'#4b4f54')}
    if(t==='calcada'){q(x,y,w,d,'#b9bab2');if(w>d)for(let i=x;i<x+w;i+=2)linha(i,y,i,y+d,'rgba(0,0,0,.12)');else for(let i=y;i<y+d;i+=2)linha(x,i,x+w,i,'rgba(0,0,0,.12)')}
    if(t==='praca'){q(x,y,w,d,'#6fa25a');q(x+8,y,2,d,'#d9c7a0');q(x,y+16,w,2,'#d9c7a0');q(x,y,w,14.6,'#dccfae');for(let i=0;i<w;i++)for(let j=0;j<14;j++)if((i+j)%2)q(x+i,y+j,1,1,'#cdbb94');roda(x+9,y+16.5,1.6,'#b8644a',5)}
    if(t==='patio')for(let i=0;i<w;i++)for(let j=0;j<d;j++)q(x+i,y+j,1,1,(i+j)%2?'#d6c9ad':'#cbbd9e');
    if(t==='quadra'){q(x,y,w,d,'#2f7f68');q(x+.6,y+.6,w-1.2,d-1.2,'#2f78a0');const b='rgba(255,255,255,.9)',X=x+.6,Y=y+.6,W=w-1.2,H=d-1.2;for(const[a,c,e,f]of[[X,Y,X+W,Y],[X+W,Y,X+W,Y+H],[X+W,Y+H,X,Y+H],[X,Y+H,X,Y],[X,Y+H/2,X+W,Y+H/2]])linha(a,c,e,f,b,1.6);roda(X+W/2,Y+H/2,1.4,b,1.6);
      for(const s of[Y,Y+H]){const k=s===Y?2:-2;linha(X+2,s,X+2,s+k,b,1.6);linha(X+W-2,s,X+W-2,s+k,b,1.6);linha(X+2,s+k,X+W-2,s+k,b,1.6)}}}
  // esquinas sem meio-fio e faixas pintadas
  for(const[a,b]of[[-14,4],[-38,4],[47,4]]){q(a,28.6,b,.8,'#4b4f54');q(a,-8.4,b,.8,'#4b4f54');for(let y=-6;y<27;y+=2)q(a+1.94,y,.12,1.1,'#f0cb5b');for(let i=0;i<5;i++)q(a+.25+i*.75,26.4,.4,1.5,'#e9e9e4')}
  for(let x=-70;x<80;x+=2){q(x,31.44,1.1,.12,'#f0cb5b');q(x,-9.6,1.1,.12,'#e9e9e4');q(x,-13.6,1.1,.12,'#e9e9e4');q(x,-12,2,1,'#6fa25a')}
  for(const[x]of MAPA.faixas)for(let i=0;i<7;i++)q(x+i*.62,29.2,.36,4.6,'#e9e9e4');
  for(const[nome,eixo,onde,fixo]of MAPA.ruas)for(const o of onde)eixo==='x'?escreve(nome,o,fixo-.9,'x',9,'rgba(255,255,255,.62)'):escreve(nome,fixo+1,o,'y',9,'rgba(255,255,255,.62)');
  for(let i=0;i<500;i++){const x=-60+acaso(i,1)*120,y=29+acaso(i,2)*5;q(x,y,.12,.12,i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.12)')}
  q(30,.6,1.1,24.4,'rgba(20,40,20,.28)');
  // pisos de dentro
  for(const[k,cor]of Object.entries(MAPA.chao)){const[x,y]=k.split(',').map(Number);if(!ve([iso(x,y),iso(x+1,y+1),iso(x+1,y),iso(x,y+1)]))continue;const r=acaso(x,y),par=(x+y)%2;
    if(cor==='#8f938f'){q(x,y,1,1,tom(cor,1.02+r*.07));linha(x,y,x+1,y,'rgba(0,0,0,.13)');linha(x,y,x,y+1,'rgba(0,0,0,.13)');if(r>.8)q(x+.2,y+.5,.35,.08,'rgba(0,0,0,.09)')}
    else if(cor==='#a89078'){for(let i=0;i<3;i++){q(x,y+i/3,1,1/3,tom('#b08a62',.93+acaso(x>>1,y*3+i)*.16));linha(x,y+i/3,x+1,y+i/3,'rgba(60,35,15,.3)',.5)}if((x+y*2)%3===0)linha(x,y,x,y+.33,'rgba(60,35,15,.4)',.5)}
    else if(cor==='#e6e6e0')q(x,y,1,1,par?'#f1efe6':'#a9c7b4');
    else if(cor==='#cfe0e4'){for(let i=0;i<4;i++)q(x+(i&1)/2,y+(i>>1)/2,.5,.5,(i===0||i===3)?'#dcebee':'#bcd6dd')}
    else if(cor==='#b39c7c')q(x,y,1,1,tom('#4a7a63',.97+r*.06));
    else{q(x,y,1,1,tom('#d8c5a8',par?1.03:.985));linha(x,y,x+1,y,'rgba(120,90,55,.25)',.6);linha(x,y,x,y+1,'rgba(120,90,55,.25)',.6);linha(x+.2,y+.3,x+.45,y+.05,'rgba(255,255,255,.35)',.8)}}
  q(22.1,3.2,2.8,11.6,'#2f6b45');q(22.2,3.3,2.6,11.4,'#f0cb5b');q(22.28,3.38,2.44,11.24,'#3b7d54');
  q(19.4,20.2,2.6,2.6,'#2f86b8');q(19.52,20.32,2.36,2.36,'#fbf8f0');q(19.62,20.42,2.16,2.16,'#2a77a6');escreve('SEMAP',20.7,21.5,'x',8,'#fff');
  for(const x of[4.1,19.1])q(x,24.9,1.8,.7,'#6b5140');
  for(const[x,y]of[[18,3],[18,8],[25,3],[25,8],[25,13],[3,14],[6,20],[4,6],[8,9]])poli([iso(x,y),iso(x+1.6,y),iso(x+3,y+2.2),iso(x+1.4,y+2.2)],'rgba(255,240,180,.16)');
  // sombras de contato
  for(const o of MAPA.objs){if(IGUAIS.has(o.t)&&o.t!=='banquinho')continue;if(o.t==='parede'){q(o.x+o.w,o.y,.35,o.d,'rgba(30,20,10,.2)');q(o.x,o.y+o.d,o.w,.35,'rgba(30,20,10,.2)');continue}
    if(ALTO[o.t]&&o.w>2){q(o.x+o.w,o.y+.4,1.2,o.d,'rgba(20,30,20,.25)');q(o.x,o.y+o.d,o.w,.3,'rgba(20,30,20,.2)');continue}
    if(o.t==='cadeira'){const[a,b]=iso(o.x+.5,o.y+.5);g.fillStyle='rgba(30,20,10,.2)';g.beginPath();g.ellipse(a,b,10,5,0,0,7);g.fill();continue}
    q(o.x,o.y,o.w+.28,o.d+.24,'rgba(30,20,10,.13)');q(o.x,o.y,o.w+.14,o.d+.12,'rgba(30,20,10,.16)')}
  g=velho;return cv}
function desenhaChao(){const w=L/2/Z,h=A/2/Z;
  for(let cx=Math.floor((vis.x-w)/BL);cx*BL<vis.x+w;cx++)for(let cy=Math.floor((vis.y-h)/BL);cy*BL<vis.y+h;cy++){const k=cx+','+cy;let b=blocos.get(k);if(b)blocos.delete(k);else b=pintaBloco(cx,cy);blocos.set(k,b);g.drawImage(b,cx*BL,cy*BL,BL+.4,BL+.4)}
  while(blocos.size>28)blocos.delete(blocos.keys().next().value)}
function chaoVivo(t){if(mundo.chuva){g.fillStyle='rgba(190,215,235,.16)';for(let i=0;i<30;i++){const x=-60+acaso(i,9)*120,y=28.3+acaso(i,4)*5;g.beginPath();g.ellipse(...iso(x,y),26,8,0,0,7);g.fill()}}missaoChao(t)}

// ---------- ajudantes para desenhar fachadas ----------
const fy=(a,b,Y,z0,z1,cor)=>poli([iso(a,Y,z0),iso(b,Y,z0),iso(b,Y,z1),iso(a,Y,z1)],cor); // parede virada para a esquerda da tela
const fx=(X,a,b,z0,z1,cor)=>poli([iso(X,a,z0),iso(X,b,z0),iso(X,b,z1),iso(X,a,z1)],cor); // parede virada para a direita
function letreiro(txt,x,y,z,face,tam,cor){const[a,b]=iso(x,y,z);g.save();g.translate(a,b);g.transform(1,face==='y'?.5:-.5,0,1,0,0);g.font=`bold ${tam}px sans-serif`;g.textAlign='center';g.fillStyle=cor;g.fillText(txt,0,0);g.restore()}
const bola=(x,y,r,cor,rx=1.25)=>{g.fillStyle=cor;g.beginPath();g.ellipse(x,y,r*rx,r,0,0,7);g.fill()};
P.camara=o=>{const X=o.x+o.w,Y=o.y+o.d;caixa(o.x,o.y,o.w,o.d,46,'#f3f1ea');caixa(o.x-.15,o.y-.15,o.w+.3,o.d+.3,5,'#2f5f96',46);
  for(let i=0;i<4;i++){fy(o.x+.4+i*1.45,o.x+1.3+i*1.45,Y,27,40,'#5d8fae');if(i!==1&&i!==2)fy(o.x+.4+i*1.45,o.x+1.3+i*1.45,Y,8,21,'#5d8fae')}
  for(let i=0;i<6;i++)for(const z of[8,27])fx(X,o.y+.5+i*1.6,o.y+1.5+i*1.6,z,z+13,'#4b7894');
  fy(o.x+2.1,o.x+3.9,Y,0,19,'#6b4a2f');fy(o.x+2.95,o.x+3.05,Y,0,19,'#3d2817');caixa(o.x+1.5,Y,3,.9,3,'#2f5f96',21);for(const a of[1.6,4.2])caixa(o.x+a,Y+.65,.2,.2,21,'#ffffff');
  letreiro('CÂMARA DE IRANDUBA',o.x+3,Y+.18,47.4,'y',5.6,'#fff')};
P.correios=o=>{const X=o.x+o.w,Y=o.y+o.d;caixa(o.x,o.y,o.w,o.d,32,'#f3f1ea');caixa(o.x-.1,o.y-.1,o.w+.2,o.d+.2,9,'#f2c230',32);
  for(const a of[.5,4.1])fx(X,o.y+a,o.y+a+1.3,8,22,'#5d8fae');fx(X,o.y+2.3,o.y+3.7,0,22,'#1f4e8c');fx(X,o.y+2.95,o.y+3.05,0,22,'#f2c230');for(let i=0;i<3;i++)fy(o.x+.6+i*1.8,o.x+1.7+i*1.8,Y,9,22,'#5d8fae');
  letreiro('CORREIOS',X+.1,o.y+3,34,'x',8,'#1f4e8c');caixa(X+.1,o.y+4.9,.5,.5,14,'#f2c230')};
P.casa=o=>{const i=Math.abs(o.x*3+o.y)%4,cor=['#e8c8a0','#a9cfc4','#e6b3a5','#c4cfe3'][i],X=o.x+o.w,Y=o.y+o.d,m=o.y+o.d/2,h=26,H=46,e=.35;caixa(o.x,o.y,o.w,o.d,h,cor);
  poli([iso(X,o.y,h),iso(X,Y,h),iso(X,m,H)],tom(cor,.65));poli([iso(o.x-e,o.y-e,h-2),iso(X+e,o.y-e,h-2),iso(X+e,m,H),iso(o.x-e,m,H)],'#8f4632');poli([iso(o.x-e,Y+e,h-2),iso(X+e,Y+e,h-2),iso(X+e,m,H),iso(o.x-e,m,H)],'#b85c40');
  g.strokeStyle='rgba(80,30,15,.35)';g.lineWidth=.8;for(let a=o.x;a<X;a+=.5){g.beginPath();g.moveTo(...iso(a,Y+e,h-2));g.lineTo(...iso(a,m,H));g.stroke()}
  fy(o.x+1,o.x+1.9,Y,0,17,'#6b4a2f');fy(o.x+2.8,o.x+4,Y,8,17,'#5d8fae');fx(X,o.y+1.2,o.y+2.4,8,17,'#4b7894');fx(X,o.y+3.1,o.y+4,8,17,'#4b7894')};
P.mercadinho=o=>{const X=o.x+o.w,Y=o.y+o.d;caixa(o.x,o.y,o.w,o.d,34,'#f0e4c8');caixa(o.x-.1,o.y-.1,o.w+.2,o.d+.2,8,'#c8433a',34);fy(o.x+.6,o.x+3,Y,2,20,'#5d8fae');fy(o.x+3.4,o.x+4.8,Y,0,20,'#33505f');fy(o.x+5.2,o.x+7.4,Y,2,20,'#5d8fae');
  for(let i=0;i<16;i++)poli([iso(o.x+i/2,Y,26),iso(o.x+i/2+.5,Y,26),iso(o.x+i/2+.5,Y+.9,19),iso(o.x+i/2,Y+.9,19)],i%2?'#fff':'#c8433a');for(let i=0;i<3;i++)fx(X,o.y+.8+i*1.8,o.y+1.9+i*1.8,9,22,'#4b7894');letreiro('MERCADINHO',o.x+4,Y+.12,36,'y',7,'#fff')};
P.igreja=o=>{const X=o.x+o.w,Y=o.y+o.d,m=o.y+o.d/2,h=44,H=76,b='#f6f2e8';caixa(o.x,o.y,o.w,o.d,h,b);
  poli([iso(o.x-.3,o.y-.3,h),iso(X,o.y-.3,h),iso(X,m,H),iso(o.x-.3,m,H)],'#7d4334');poli([iso(o.x-.3,Y+.3,h-2),iso(X,Y+.3,h-2),iso(X,m,H),iso(o.x-.3,m,H)],'#a85a44');
  g.strokeStyle='rgba(80,30,15,.3)';g.lineWidth=.8;for(let a=o.x;a<X;a+=.5){g.beginPath();g.moveTo(...iso(a,Y+.3,h-2));g.lineTo(...iso(a,m,H));g.stroke()}
  for(let i=0;i<4;i++){const a=o.x+.8+i*1.8;fy(a,a+.8,Y,12,30,'#4f8fb0');const[u,v]=iso(a+.4,Y,30);bola(u,v,5.5,'#4f8fb0',1)}
  poli([iso(X+.05,o.y-.2,0),iso(X+.05,Y+.2,0),iso(X+.05,Y+.2,h+4),iso(X+.05,m,H+9),iso(X+.05,o.y-.2,h+4)],'#e9e3d3');
  g.strokeStyle='#3f7fb0';g.lineWidth=2.4;g.beginPath();g.moveTo(...iso(X+.05,Y+.2,h+4));g.lineTo(...iso(X+.05,m,H+9));g.lineTo(...iso(X+.05,o.y-.2,h+4));g.stroke();
  fx(X+.06,m-.95,m+.95,0,25,'#6b4a2f');fx(X+.06,m-.05,m+.05,0,25,'#3d2817');{const[u,v]=iso(X+.06,m,52);bola(u,v,8,'#3f7fb0',.85);bola(u,v,5.6,'#a9d4ea',.85);g.strokeStyle='#3f7fb0';g.lineWidth=1.2;g.beginPath();g.moveTo(u,v-7);g.lineTo(u,v+7);g.moveTo(u-6,v+3);g.lineTo(u+6,v-3);g.stroke()}
  // torre do sino
  const T=[X-1.9,Y-1.8];caixa(T[0],T[1],2,2,92,b);for(const z of[44,88])caixa(T[0]-.08,T[1]-.08,2.16,2.16,3,'#3f7fb0',z);fx(T[0]+2,T[1]+.55,T[1]+1.45,64,82,'#33404a');fy(T[0]+.55,T[0]+1.45,T[1]+2,64,82,'#3c4b56');
  const t=iso(T[0]+1,T[1]+1,124);poli([iso(T[0],T[1]+2,91),iso(T[0]+2,T[1]+2,91),t],'#4f93c4');poli([iso(T[0]+2,T[1]+2,91),iso(T[0]+2,T[1],91),t],'#39719b');g.strokeStyle='#e0b93a';g.lineWidth=2.2;g.beginPath();g.moveTo(t[0],t[1]+1);g.lineTo(t[0],t[1]-15);g.moveTo(t[0]-4.5,t[1]-10);g.lineTo(t[0]+4.5,t[1]-10);g.stroke();
  letreiro('SÃO JOÃO BATISTA',X+.1,m-.4,33,'x',5.4,'#3f5f7a')};
P.quiosque=o=>{const X=o.x+o.w,Y=o.y+o.d,n=(o.x+32)/5,nome=['TACACÁ','AÇAÍ','TAPIOCA'][n],cor=['#e0a92e','#6b3f7d','#c8433a'][n];caixa(o.x+.2,o.y+.2,2.6,1.6,14,cor);caixa(o.x+.1,o.y+.1,2.8,1.85,2,'#f3ead2',14);for(const[a,b]of[[.2,1.7],[2.6,1.7],[2.6,.2]])caixa(o.x+a,o.y+b,.16,.16,16,'#6b4a2f',16);
  const t1=iso(o.x+.9,o.y+1,48),t2=iso(o.x+2.1,o.y+1,48);poli([iso(o.x-.3,Y+.3,29),iso(X+.3,Y+.3,29),t2,t1],'#c99a55');poli([iso(X+.3,Y+.3,29),iso(X+.3,o.y-.3,29),t2],'#a37a3e');letreiro(nome,o.x+1.5,Y-.18,5,'y',7,'#fff')};
P.barraca=o=>{const c=['#c8433a','#2f86b8','#2f6b45','#e0a92e'][Math.abs(o.x/4+o.y/4*3|0)%4],n=Math.abs(o.x+o.y);caixa(o.x+.1,o.y+.2,1.8,.7,10,'#a8703e');for(const a of[.08,1.8])caixa(o.x+a,o.y+.85,.1,.1,28,'#e9e6df');
  for(let i=0;i<4;i++){const k=['#f0a93b','#d62828','#57a04c','#6b3f7d','#f0cb5b'][(n+i)%5];caixa(o.x+.16+i*.43,o.y+.28,.38,.5,2,'#8a5a2b',10);for(let j=0;j<4;j++){const[a,b]=iso(o.x+.26+i*.43+(j&1)*.17,o.y+.4+(j>>1)*.22,14);bola(a,b,2.3,k,1.1)}}
  for(let i=0;i<8;i++)poli([iso(o.x-.1+i*.275,o.y-.1,36),iso(o.x-.1+(i+1)*.275,o.y-.1,36),iso(o.x-.1+(i+1)*.275,o.y+1.15,27),iso(o.x-.1+i*.275,o.y+1.15,27)],i%2?'#fbf8f0':c)};
P.guardasol=o=>{caixa(o.x+.2,o.y+.2,.6,.6,2,'#f3f1ea',10);caixa(o.x+.45,o.y+.45,.1,.1,34,'#8d949a');const[a,b]=iso(o.x+.5,o.y+.5,34);for(let i=0;i<8;i++){const p=n=>[a+Math.cos(n*Math.PI/4)*21,b+3+Math.sin(n*Math.PI/4)*10];poli([[a,b-9],p(i),p(i+1)],i%2?'#fbf8f0':'#c8433a')}};
P.mastro=o=>{caixa(o.x+.25,o.y+.25,.5,.5,6,'#d6d2c4');caixa(o.x+.46,o.y+.46,.08,.08,96,'#c3c8cc',6);const k=['#2f8f4e','#2456c9','#f4f1e6'][((o.x+27)/2|0)%3],[a,b]=iso(o.x+.5,o.y+.5,100);g.fillStyle=k;g.beginPath();g.moveTo(a+1,b);g.quadraticCurveTo(a+11,b-4,a+27,b+2);g.lineTo(a+27,b+19);g.quadraticCurveTo(a+12,b+13,a+1,b+17);g.fill();g.fillStyle=k==='#f4f1e6'?'#c8433a':'#f0cb5b';g.fillRect(a+3,b+7,22,3)};
P.placa=o=>{const n={'-10':'R. JARAQUI','-34':'R. MATRINXÃ',46:'R. TAMBAQUI'}[o.x];caixa(o.x+.44,o.y+.44,.12,.12,44,'#8d949a');const[a,b]=iso(o.x+.5,o.y+.5,44);g.fillStyle='#1f4e8c';g.beginPath();g.roundRect(a-26,b-9,52,13,2);g.fill();g.strokeStyle='#fff';g.lineWidth=.8;g.stroke();g.font='bold 7px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(n,a,b)};
P.acai=o=>{const[a,b]=iso(o.x+.5,o.y+.5);bola(a+6,b+1,6,'rgba(20,40,20,.25)',2.2);
  for(const[dx,alt,inc]of[[-5,62,-7],[4,78,5],[0,50,2]]){const tx=a+dx+inc,ty=b-alt;g.strokeStyle='#8b7a62';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(a+dx*.5,b);g.quadraticCurveTo(a+dx,b-alt/2,tx,ty);g.stroke();
    g.fillStyle='#4b2a5a';g.beginPath();g.ellipse(tx+1,ty+5,2.6,4,0,0,7);g.fill();
    for(let i=0;i<9;i++){const an=-2.9+i*.36+(i%2)*.1,l=17+i%3*3,ex=tx+Math.cos(an)*l*1.05,ey=ty+Math.sin(an)*l*.55+7;g.strokeStyle=['#3d7a35','#56983f','#2f6530'][i%3];g.lineWidth=3;g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo(tx+Math.cos(an)*l*.6,ty+Math.sin(an)*l*.9-5,ex,ey);g.stroke()}}};
P.mangueira=o=>{const[a,b]=iso(o.x+.5,o.y+.5);bola(a+7,b+1,11,'rgba(20,40,20,.28)',2.4);g.fillStyle='#6a4a30';g.beginPath();g.moveTo(a-5,b+1);g.lineTo(a-3,b-30);g.lineTo(a+4,b-30);g.lineTo(a+5,b+1);g.fill();
  for(const[x,y,r,k]of[[0,-38,20,'#2c5a2c'],[-14,-42,14,'#336a31'],[15,-43,14,'#2f6330'],[0,-55,17,'#41803a'],[-8,-52,12,'#4d8f42'],[7,-60,10,'#63a54e'],[-3,-63,7,'#79b85c']])bola(a+x,b+y,r,k);
  for(const[x,y]of[[-13,-35],[10,-37],[2,-45],[17,-44]])bola(a+x,b+y,2.1,'#f0a93b',.9)};
P.arbusto=o=>{const[a,b]=iso(o.x+.5,o.y+.5);bola(a+3,b+1,5,'rgba(20,40,20,.25)',2.3);bola(a-5,b-5,6,'#2f6530');bola(a+5,b-5,6.5,'#3a7636');bola(a,b-9,7,'#4d8f42');for(const[x,y]of[[-5,-8],[4,-10],[0,-4],[7,-5]])bola(a+x,b+y,1.3,'#e8527a',1)};
P.poste=o=>{caixa(o.x+.42,o.y+.42,.16,.16,62,'#59635f');caixa(o.x+.42,o.y+.42,.16,.9,2,'#59635f',61);caixa(o.x+.38,o.y+1.05,.24,.32,3,'#fff3c4',58)};
P.banquinho=o=>{caixa(o.x+.1,o.y+.3,.12,.5,6,'#55585e');caixa(o.x+1.75,o.y+.3,.12,.5,6,'#55585e');caixa(o.x,o.y+.25,2,.6,2,'#a8703e',6);caixa(o.x,o.y+.2,2,.1,8,'#8f5c30',8)};
if(!NATAL){ // fora de dezembro, as árvores viram vasos e o Papai Noel vira bebedouro
  P.arvore=o=>{caixa(o.x+.28,o.y+.28,.44,.44,11,'#e9e6df');const[a,b]=iso(o.x+.5,o.y+.5,12);for(let i=0;i<8;i++){const n=-2.8+i*.36;g.strokeStyle=i%2?'#3a7f3f':'#57a04c';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+Math.cos(n)*7,b-18,a+Math.cos(n)*15,b-16+Math.sin(n)*13);g.stroke()}};
  P.noel=o=>{caixa(o.x+.25,o.y+.25,.5,.5,20,'#f4f6f7');caixa(o.x+.32,o.y+.32,.36,.36,13,'#8cc9ea',20);caixa(o.x+.42,o.y+.76,.16,.04,2,'#2f86b8',14)}}
// mata em volta do bairro, só para olhar
const mata=[];for(let x=MAPA.X0-14;x<MAPA.X1+14;x++)for(let y=MAPA.Y0-14;y<MAPA.Y1+14;y++){if(x>=MAPA.X0&&x<MAPA.X1&&y>=MAPA.Y0&&y<MAPA.Y1)continue;const n=MAPA.sorteado(x,y);
  if(n>.1||MAPA.zonas.some(([,a,b,w,d])=>x>=a-1&&x<=a+w&&y>=b-1&&y<=b+d))continue;const t=n<.05?'mangueira':n<.08?'acai':'arbusto';mata.push({x,y,k:x+y,f:()=>carimbo(t,{t,x,y,w:1,d:1},ALTO[t])})}

// ---------- quadra e bola ----------
const bolinha={vx:-25,vy:20,x:-25,y:20,giro:0};
function trave(y,l){l.push({k:-27+y,f:()=>{for(const x of[-27,-23.1])caixa(x,y+.45,.1,.1,24,'#ffffff');caixa(-27,y+.45,4,.1,2,'#ffffff',24);g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=.6;for(let i=1;i<10;i++){g.beginPath();g.moveTo(...iso(-27+i*.4,y+.5,24));g.lineTo(...iso(-27+i*.4,y+.5,0));g.stroke()}for(let z=5;z<24;z+=5){g.beginPath();g.moveTo(...iso(-27,y+.5,z));g.lineTo(...iso(-23,y+.5,z));g.stroke()}}})}

// ---------- trânsito: os carros param para quem está na rua ----------
const carros=[];let proxCarro=1;const VIAS=[[29.7,-1],[32.2,1],[-10.9,1],[-14.9,-1]],C0=-62,C1=72;
const tamCarro=o=>o.m==='onibus'?4.2:o.m==='moto'?1.2:2.2;
function carro(o){const{x,y,m,cor}=o,frente=o.v>0,tam=tamCarro(o);
  poli([iso(x-.05,y+.05),iso(x+tam+.15,y+.05),iso(x+tam+.15,y+1.1),iso(x-.05,y+1.1)],'rgba(0,0,0,.25)');
  if(m==='moto'){caixa(x+.05,y+.4,.3,.14,7,'#1c1e22');caixa(x+.85,y+.4,.3,.14,7,'#1c1e22');caixa(x+.2,y+.36,.75,.22,5,cor,5);caixa(x+.4,y+.32,.28,.3,13,'#f0cb5b',9);caixa(x+.44,y+.34,.24,.26,8,'#e63946',22);return}
  for(const dx of[.25,tam-.65])caixa(x+dx,y+.86,.42,.12,6,'#1c1e22');
  if(m==='onibus'){caixa(x,y+.05,tam,.9,9,cor,3);caixa(x,y+.05,tam,.9,10,'#2c3e4c',12);for(let i=0;i<6;i++)caixa(x+.12+i*.7,y+.95,.52,.01,7,'#a9d4ea',13.5);caixa(x,y+.05,tam,.9,3,'#f4f1e6',22)}
  else{caixa(x,y+.08,tam,.84,7,cor,3);caixa(x+(frente?.4:.55),y+.14,1.25,.72,7,'#2c3e4c',10);caixa(x+(frente?.47:.62),y+.86,.5,.01,5,'#a9d4ea',11);caixa(x+(frente?1.05:1.2),y+.86,.5,.01,5,'#a9d4ea',11);caixa(x+(frente?.45:.6),y+.16,1.15,.68,1.5,cor,17)}
  const f=frente?x+tam:x;for(const dy of[.15,.7])caixa(f-.03,y+dy,.06,.18,2.5,'#fff6cf',6)}
function cenarioLista(l,dt){
  for(const o of mata)if(naTela(o.x,o.y,130))l.push(o);
  if(vis.x<200)for(const y of[12,27.2])if(naTela(-25,y,130))trave(y,l);
  const b=bolinha,dx=b.x-b.vx,dy=b.y-b.vy,s=Math.hypot(dx,dy);if(s>.02){const n=Math.min(1,dt*5);b.vx+=dx*n;b.vy+=dy*n;b.giro+=dt*s*4}
  if(naTela(b.vx,b.vy))l.push({k:b.vx+b.vy+.02,f:()=>{const z=Math.min(12,s*3),[a,c]=iso(b.vx+.5,b.vy+.5);bola(a,c,3,'rgba(0,0,0,.25)',2);bola(a,c-6-z,5.5,'#fdfdfb',1);for(let i=0;i<4;i++)bola(a+Math.cos(b.giro+i*1.57)*3,c-6-z+Math.sin(b.giro+i*1.57)*3,1.3,'#23262b',1)}});
  if(npc)l.push({k:npc.vx+npc.vy+.05,f:()=>boneco(npc)});
  proxCarro-=dt;if(proxCarro<0&&carros.length<9){proxCarro=1.5+Math.random()*3;const[y,v]=VIAS[Math.random()*4|0],n=Math.random(),m=n<.14?'onibus':n<.42?'moto':'carro';
    if(!carros.some(q=>q.y===y&&(v>0?q.x<C0+9:q.x>C1-14)))carros.push({x:v>0?C0:C1-5,y,v:v*(m==='onibus'?4.5:6),a:0,m,cor:m==='onibus'?'#2f86b8':['#c8433a','#f4f1e6','#6d757d','#2f6b45','#e0a92e','#2b2f38'][Math.random()*6|0]})}
  const gentes=[...Object.values(gente),cao];
  for(let i=carros.length;i--;){const o=carros[i],t=tamCarro(o),f=o.v>0?o.x+t:o.x,dir=Math.sign(o.v);
    const livre=(x,larg)=>{const n=(x-f)*dir;return n<-t-.5||n>larg};
    const parar=gentes.some(p=>p.vy>o.y-.9&&p.vy<o.y+1&&!livre(p.vx+.5,2.6))||carros.some(q=>q!==o&&q.y===o.y&&(q.x-o.x)*dir>0&&((q.v>0?q.x:q.x+tamCarro(q))-f)*dir<1.4);
    if(parar&&o.a>.8&&naTela(o.x,o.y))nota(o.m==='onibus'?260:390,.16,.03,'square');
    o.a+=((parar?0:1)-o.a)*Math.min(1,dt*(parar?14:2.5));o.x+=o.v*o.a*dt;if(o.x<C0-1||o.x>C1-3){carros.splice(i,1);continue}
    const a=Math.min(1,(o.x-C0)/3,(C1-3-o.x)/3);if(naTela(o.x,o.y,140))l.push({k:o.x+o.y+t/2,f:()=>{g.globalAlpha=Math.max(0,a);carro(o);g.globalAlpha=1}})}}
const postes=MAPA.objs.filter(o=>o.t==='poste');
function luzesRua(e){for(const{x,y}of postes)if(naTela(x,y,140)){brilho(...iso(x+.5,y+1.2,58),16,'255,235,170',.8*e);brilho(...iso(x+.5,y+1.6),75,'255,205,120',.36*e)}
  for(const o of carros)if(naTela(o.x,o.y,140))brilho(...iso(o.v>0?o.x+tamCarro(o)+1:o.x-1,o.y+.5),34,'255,240,190',.5*e);
  if(NATAL)for(const o of MAPA.objs)if(o.t==='arvore'&&naTela(o.x,o.y))brilho(...iso(o.x+.5,o.y+.5,28),34,'255,215,120',.35*e)}
