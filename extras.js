// Objetos interativos, sons, clima, mesa própria, quadro, velha, enfeites e mini mapa
let mundo={radio:0,porta:false,chuva:false,poca:null,bolo:0,assando:false,tv:{b:Array(9).fill(''),j:[0,0],vez:0},quadro:[]};
let minhaMesa=null;try{minhaMesa=JSON.parse(localStorage.getItem('semapMesa'))}catch{}
const guardaMesa=()=>{try{localStorage.setItem('semapMesa',JSON.stringify(minhaMesa))}catch{}};

// ---------- sons (gerados no navegador, sem arquivos) ----------
let audio=null,mudo=false,ruido=null,chuvaGanho=null;
function ligaSom(){if(audio)return;try{audio=new AudioContext()}catch{return}
  ruido=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=audio.createBufferSource(),f=audio.createBiquadFilter();s.buffer=ruido;s.loop=true;f.type='lowpass';f.frequency.value=1400;chuvaGanho=audio.createGain();chuvaGanho.gain.value=0;s.connect(f).connect(chuvaGanho).connect(audio.destination);s.start()}
addEventListener('pointerdown',()=>{ligaSom();if(audio)audio.resume()});
function nota(freq,dur,vol=.05,tipo='sine',quando=0){if(!audio||mudo)return;const t=audio.currentTime+quando,o=audio.createOscillator(),gn=audio.createGain();
  o.type=tipo;o.frequency.value=freq;gn.gain.setValueAtTime(vol,t);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(gn).connect(audio.destination);o.start(t);o.stop(t+dur)}
const som={passo:v=>nota(90,.05,v,'triangle'),porta:()=>{nota(160,.12,.1,'square');nota(110,.18,.1,'square',.1)},
  latido:()=>{nota(420,.09,.12,'sawtooth');nota(380,.11,.12,'sawtooth',.16)},chat:()=>{nota(880,.08);nota(1175,.12,.05,'sine',.08)},
  impressora:()=>{for(let i=0;i<6;i++)nota(i%2?300:220,.06,.06,'square',i*.08)},ding:()=>[1047,1319,1568].forEach((f,i)=>nota(f,.4,.08,'sine',i*.12)),tapa:()=>nota(120,.1,.2,'square'),moeda:()=>{nota(988,.09,.05,'square');nota(1319,.25,.05,'square',.08)},erro:()=>nota(170,.22,.08,'sawtooth'),
  papel:()=>nota(1400+Math.random()*300,.07,.06,'triangle'),alarme:()=>[660,880,660,880].forEach((f,i)=>nota(f,.14,.06,'square',i*.16))};
// rádio: melodias próprias, mais alto perto do aparelho
const ESTACOES=['Desligado','Forró da copa','Calminha','Anos 80'];
const MUSICAS=[null,{v:'square',bpm:130,n:[392,440,494,440,392,330,392,0,440,494,523,494,440,392,440,0]},{v:'sine',bpm:70,n:[262,0,330,0,392,0,330,0,220,0,262,0,330,0,294,0]},{v:'sawtooth',bpm:110,n:[220,440,220,330,262,523,262,392,196,392,196,294,247,494,247,370]}];
let passoRadio=0,proxNota=0;
setInterval(()=>{const m=MUSICAS[mundo.radio],eup=gente[eu];if(!m||!eup){return}const t=performance.now();if(t<proxNota)return;proxNota=t+30000/m.bpm;
  const f=m.n[passoRadio++%m.n.length],d=Math.hypot(eup.vx-1,eup.vy-5);if(f)nota(f,.25,(m.v==='sine'?.07:.025)*Math.max(.25,1-d/22),m.v)},20);
setInterval(()=>{const p=gente[eu];if(p&&p.rota.length)som.passo(.06);if(chuvaGanho)chuvaGanho.gain.value=mundo.chuva&&!mudo&&eu?.05:0},280);

// ---------- desenhos novos ----------
P.radio=o=>{caixa(o.x,o.y,1,1,12,'#8a6a4f');caixa(o.x+.15,o.y+.3,.7,.4,9,'#c0392b',12);caixa(o.x+.25,o.y+.71,.2,.01,5,'#222222',14);caixa(o.x+.6,o.y+.71,.2,.01,5,'#222222',14);
  if(mundo.radio){const t=performance.now()/600,[a,b]=iso(o.x+.5,o.y+.5,34+(t%1)*18);g.font='13px sans-serif';g.fillStyle='#ffd84d';g.fillText(t%2<1?'♪':'♫',a+Math.sin(t*3)*6,b)}};
P.quadro=o=>{caixa(o.x+.05,o.y,.1,1,26,'#8d949a',6);caixa(o.x+.16,o.y+.08,.02,.84,20,'#ffffff',9);if(mundo.quadro.length)for(let i=0;i<3;i++)caixa(o.x+.19,o.y+.2+i*.22,.01,.14,3,mundo.quadro.at(-1-i)?.[4]||'#2456c9',14+i*4)};
P.noel=o=>{caixa(o.x+.3,o.y+.3,.18,.3,5,'#111111');caixa(o.x+.55,o.y+.3,.18,.3,5,'#111111');caixa(o.x+.22,o.y+.22,.6,.5,16,'#c8252c',5);caixa(o.x+.22,o.y+.73,.6,.01,3,'#111111',9);
  caixa(o.x+.3,o.y+.3,.42,.4,9,'#f1c8a5',21);caixa(o.x+.3,o.y+.68,.42,.08,8,'#ffffff',18);caixa(o.x+.28,o.y+.28,.46,.44,3,'#ffffff',30);caixa(o.x+.34,o.y+.34,.34,.34,7,'#c8252c',33);caixa(o.x+.6,o.y+.4,.14,.14,4,'#ffffff',40);
  caixa(o.x-.05,o.y+.4,.3,.35,12,'#8a5a2b')};
P.arvore=o=>{caixa(o.x+.4,o.y+.4,.2,.2,8,'#6b4a2f');for(let i=0;i<4;i++){const r=.9-i*.2,z=8+i*9;caixa(o.x+.5-r/2,o.y+.5-r/2,r,r,9,'#2e7d46',z);
    caixa(o.x+.5-r/4,o.y+.5+r/2,.1,.03,3,['#e63946','#ffd84d','#4dc3ff'][(i+(performance.now()/500|0))%3],z+3)}caixa(o.x+.42,o.y+.42,.16,.16,6,'#ffd84d',44)};

function deco(o,d,nome){if(d.includes('planta')){caixa(o.x+.08,o.y+.2,.22,.22,5,'#b5651d',13);caixa(o.x+.05,o.y+.17,.28,.28,7,'#3fa34d',18)}
  if(d.includes('foto')){caixa(o.x+1.55,o.y+.22,.34,.06,10,'#c9a227',13);caixa(o.x+1.59,o.y+.29,.26,.01,7,'#9fd3f0',14.5)}
  if(d.includes('luminaria')){caixa(o.x+1.72,o.y+.2,.18,.18,1,'#2b2d33',13);caixa(o.x+1.79,o.y+.27,.04,.04,11,'#2b2d33',14);caixa(o.x+1.7,o.y+.26,.22,.2,4,'#f0cb5b',24);if(escuridao()>.3){const[a,b]=iso(o.x+1.8,o.y+.4,20);brilho(a,b,22,'255,220,130',.5)}}
  if(d.includes('globo')){caixa(o.x+.42,o.y+.72,.14,.14,2,'#8a5a2b',13);const[a,b]=iso(o.x+.49,o.y+.79,19);bola(a,b,4.2,'#3f9ccf',1);bola(a-1,b-1,1.8,'#57a04c',1);bola(a+2,b+1.5,1.3,'#57a04c',1)}
  if(d.includes('aquario')){caixa(o.x+.06,o.y+.55,.34,.3,9,'#9fdcf0',13);const n=Math.sin(performance.now()/500)*.08;caixa(o.x+.18+n,o.y+.86,.09,.01,2.5,'#f08a24',16)}
  if(d.includes('trofeu')){caixa(o.x+1.42,o.y+.2,.18,.18,3,'#4a3222',13);caixa(o.x+1.48,o.y+.26,.06,.06,3,'#e0a92e',16);caixa(o.x+1.41,o.y+.19,.2,.2,6,'#f2c230',19)}
  if(d.includes('caneca'))caixa(o.x+1.7,o.y+.65,.17,.17,6,'#e63946',13);
  if(d.includes('boneco')){caixa(o.x+1.15,o.y+.2,.14,.14,6,'#2456c9',13);caixa(o.x+1.14,o.y+.19,.16,.16,5,'#f1c8a5',19)}
  // plaquinha fina no alto da divisória, inclinada junto com a mesa
  const[a,b]=iso(o.x+1,o.y+.12,27);g.save();g.translate(a,b);g.transform(1,.5,0,1,0,0);
  g.font='bold 5px sans-serif';g.textAlign='center';const w=Math.min(26,g.measureText(nome).width+4);
  g.fillStyle='#2b3440';g.fillRect(-w/2,-6,w,6);g.fillStyle='#f5d675';g.fillText(nome,0,-1.4,w-3);g.restore()}
function extraLista(l){
  for(const p of Object.values(gente))if(p.mesa){const m=p.mesa;l.push({k:m.x+m.y+.52,f:()=>deco(m,m.deco,p.nome)})}
  // janelão entre o salão e a recepção (enfeitado no Natal)
  l.push({k:19+18+1.2,f:()=>{g.globalAlpha=.45;caixa(18,18.4,3,.15,20,'#bfe6f5',12);g.globalAlpha=1;if(!NATAL)return;caixa(18,18.45,3,.2,3,'#1f5c38',32);caixa(18,18.45,3,.2,3,'#1f5c38',9);
    for(let i=0;i<9;i++)caixa(18.1+i*.33,18.66,.14,.02,5,['#c8252c','#2e7d46','#ffffff'][i%3],16+(i%2)*7)}});
  // aparelho de ar no salão, em cima da poça
  if(mundo.poca){const{x,y}=mundo.poca;l.push({k:x+y-.6,f:()=>{g.fillStyle='rgba(70,160,220,.6)';g.beginPath();g.ellipse(...iso(x+.5,y+.5),15,7,0,0,7);g.fill();
    const f=(performance.now()/700)%1;caixa(x+.45,y+.45,.1,.1,3,'#4aa8e0',60*(1-f));caixa(x+.15,y+.3,.7,.25,9,'#ffffff',62)}})}
  // letreiro na calçada
  l.push({k:8.2+27,f:()=>caixa(8.2,27,.2,.2,30,'#7fbf95')},{k:13.8+27,f:()=>{caixa(13.8,27,.2,.2,30,'#7fbf95');const[a,b]=iso(11,27.1,34);g.font='bold 13px sans-serif';g.textAlign='center';g.fillStyle='#f4fbf6';g.fillRect(a-52,b-15,104,28);g.fillStyle='#1746a0';g.fillText('SEMAP',a,b-2);g.font='7px sans-serif';g.fillText('Administração e Planejamento',a,b+8)}});
  // porta da sala do chefe
  l.push({k:23+21+.02,f:()=>{if(mundo.porta)caixa(23.35,21,.3,1,30,'#2f6b45');else caixa(22.1,21,.9,.14,30,'#2f6b45')}});
  if(mundo.assando){const t=performance.now()/600;l.push({k:1+10+.1,f:()=>{const[a,b]=iso(1.5,10.5,28+(t%1)*14);g.font='13px sans-serif';g.fillStyle='#fff';g.fillText('♨',a,b)}})}
  if(mundo.bolo)l.push({k:8+8+.6,f:()=>{caixa(5.9,8.2,.9,.6,5,'#f7d9a8',14);caixa(5.9,8.2,.9,.6,3,'#e8749a',19);caixa(6.3,8.45,.06,.06,7,'#ffffff',22);const[a,b]=iso(6.4,8.5,40);rotulo('🎂 '+mundo.bolo+' fatias',a,b,'#fff','#000')}})}

// ---------- chuva, fachada e telhado ----------
let teto=0;
function telhado(x0,x1){const y0=0,y1=25,m=(x0+x1)/2,h=34,a=62;
  poli([iso(x0,y0,h),iso(m,y0,a),iso(m,y1,a),iso(x0,y1,h)],'#4f7a5c');poli([iso(m,y0,a),iso(x1,y0,h),iso(x1,y1,h),iso(m,y1,a)],'#3d6249');
  poli([iso(x0,y1,h),iso(m,y1,a),iso(x1,y1,h)],'#a8d5b5');
  for(const[z,alt,cor]of[[0,12,'#c9c6bf'],[12,3,'#26503a'],[15,3,'#c9b265'],[18,3,'#3587b3'],[21,13,'#8fbb9d']])poli([iso(x1,y0,z),iso(x1,y1,z),iso(x1,y1,z+alt),iso(x1,y0,z+alt)],cor);
  for(let y=2;y<24;y+=4)poli([iso(x1,y,12),iso(x1,y+1.8,12),iso(x1,y+1.8,27),iso(x1,y,27)],'#5f8fa8');
  g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1;for(let y=2;y<y1;y+=2){g.beginPath();g.moveTo(...iso(x0,y,h));g.lineTo(...iso(m,y,a));g.lineTo(...iso(x1,y,h));g.stroke()}
  // parede da frente, com faixas como na fachada
  for(const[z,alt,cor]of[[0,12,'#e9e6df'],[12,3,'#2f5d3f'],[15,3,'#e8cf7a'],[18,3,'#3f9ccf'],[21,13,'#a8d5b5']])
    for(const[p,q]of x0?[[16,19],[21,30]]:[[0,4],[6,14]])poli([iso(p,y1,z),iso(q,y1,z),iso(q,y1,z+alt),iso(p,y1,z+alt)],cor)}
const tetos=[{t:'teto',x:0,y:0,w:14,d:25},{t:'teto',x:16,y:0,w:14,d:25}];P.teto=o=>telhado(o.x,o.x+o.w);tetos.forEach(predio);
function extraCena(dt){
  const eup=gente[eu],noSetor=!eup||(eup.vx>-.6&&eup.vx<29.6&&eup.vy>-.6&&eup.vy<24.4);teto+=((noSetor?0:1)-teto)*Math.min(1,dt*5);for(const o of tetos)o.alfa=teto;
  if(mundo.chuva){g.strokeStyle='rgba(180,210,255,.7)';g.lineWidth=1;const t=performance.now()/500;
    for(let i=0;i<170;i++){const n=i*.37+t,f=n%1,giro=Math.floor(n),r=acaso(i,giro%997),s=acaso(giro%991,i),[x,y]=noChao([vis.x+(r-.5)*L/Z,vis.y+(s-.5)*A/Z]);
      if(teto<.5&&MAPA.dentro(x,y))continue;const[px,py]=iso(x+.5,y+.5,90*(1-f));g.beginPath();g.moveTo(px,py);g.lineTo(px-2,py+9);g.stroke();if(f>.85){g.beginPath();g.ellipse(...iso(x+.5,y+.5),(f-.85)*40,(f-.85)*20,0,0,7);g.stroke()}}}}
// ---------- minimapa: o bairro em volta de você ----------
const minis={},CORES={rua:'#6b7075',calcada:'#c9c9c0',praca:'#8fc07a',quadra:'#3f86a8',patio:'#d9cdb2'};
const COR_OBJ={parede:'#2f6b45',camara:'#7a93b8',correios:'#e0b93a',igreja:'#a9826b',casa:'#b9a695',mercadinho:'#b9a695',quiosque:'#c98a45',barraca:'#d0604f',mangueira:'#4f8a45',acai:'#4f8a45',arbusto:'#6aa257'};
function mini(e){if(minis[e])return minis[e];const cv=document.createElement('canvas'),W=MAPA.X1-MAPA.X0,H=MAPA.Y1-MAPA.Y0;cv.width=W*e;cv.height=H*e;const q=cv.getContext('2d');q.scale(e,e);q.translate(-MAPA.X0,-MAPA.Y0);
  q.fillStyle='#a9cf95';q.fillRect(MAPA.X0,MAPA.Y0,W,H);for(const[t,x,y,w,d]of MAPA.zonas){q.fillStyle=CORES[t];q.fillRect(x,y,w,d)}
  for(const[k,cor]of Object.entries(MAPA.chao)){const[x,y]=k.split(',').map(Number);q.fillStyle=cor==='#8f938f'?'#c9c9c0':cor;q.fillRect(x,y,1.05,1.05)}
  for(const o of MAPA.objs){q.fillStyle=COR_OBJ[o.t]||'rgba(60,50,40,.35)';q.fillRect(o.x,o.y,o.w,o.d)}return minis[e]=cv}
const miniTela=()=>{const w=L<700?92:128;return{w,h:w*.8|0,x:L-w-14,y:L<700?62:60}};
const naMini=e=>{const m=miniTela();return e.clientX>m.x-5&&e.clientX<m.x+m.w+5&&e.clientY>m.y-5&&e.clientY<m.y+m.h+24};
function extraHud(t){
  if(!eu)return;const m=miniTela(),p=gente[eu],lado=44,e=m.w/lado,alt=m.h/e,cv=mini(6),x0=Math.max(MAPA.X0,Math.min(MAPA.X1-lado,p.vx-lado/2)),y0=Math.max(MAPA.Y0,Math.min(MAPA.Y1-alt,p.vy-alt/2));
  g.setTransform(D,0,0,D,0,0);g.fillStyle='rgba(251,248,240,.96)';g.beginPath();g.roundRect(m.x-5,m.y-5,m.w+10,m.h+28,12);g.fill();
  g.save();g.beginPath();g.roundRect(m.x,m.y,m.w,m.h,8);g.clip();g.drawImage(cv,(x0-MAPA.X0)*6,(y0-MAPA.Y0)*6,lado*6,alt*6,m.x,m.y,m.w,m.h);
  const ponto=(x,y,cor,r)=>{const a=Math.max(m.x+4,Math.min(m.x+m.w-4,m.x+(x+.5-x0)*e)),b=Math.max(m.y+4,Math.min(m.y+m.h-4,m.y+(y+.5-y0)*e));g.fillStyle=cor;g.beginPath();g.arc(a,b,r,0,7);g.fill()};
  missaoMapa(ponto,3,t);ponto(cao.vx,cao.vy,'#8a5a2b',2.2);for(const q of Object.values(gente)){ponto(q.vx,q.vy,q.id===eu?'#17352a':'#fff',4.4);ponto(q.vx,q.vy,q.cor,3)}g.restore();
  let nome=MAPA.lugar(Math.round(p.vx),Math.round(p.vy));g.fillStyle='#1d2b25';g.font='600 11.5px ui-rounded,"Segoe UI",sans-serif';g.textAlign='center';g.fillText(nome,m.x+m.w/2,m.y+m.h+16,m.w+4);
  if(!mundo.vento&&!mundo.ev&&(!alertaAte||t>alertaAte))alerta(travada?'🖨️ A impressora do salão travou! Vá lá dar um tapa.':'');
  if(mundo.poca&&Math.round(p.vx)===mundo.poca.x&&Math.round(p.vy)===mundo.poca.y&&!(t<p.emoAte)){p.emo='💫';p.emoAte=t+1200;tremor=6;aviso(p.nome+' escorregou na poça!')}}

// ---------- cliques nos objetos ----------
let quer=null;
function irAte(x,y,feito){const p=gente[eu];if(Math.round(p.vx)===x&&Math.round(p.vy)===y&&!p.rota.length)return feito();quer={x,y,feito};irPara(x,y)}
setInterval(()=>{const p=gente[eu];if(!quer||!p||p.rota.length)return;if(p.vx===quer.x&&p.vy===quer.y){const f=quer.feito;quer=null;f()}},300);
function extraClique(acerta,x,y,e){
  quer=null;
  const trata=()=>{tarefa='';pegar=false;return true};
  if(mundo.bolo&&acerta(5.9,8,34)){irAte(6,7,()=>manda({t:'fatia'}));return trata()}
  if(mundo.poca&&acerta(mundo.poca.x,mundo.poca.y,14)){const v=vizinho(mundo.poca.x,mundo.poca.y);irAte(v[0],v[1],()=>manda({t:'secar'}));return trata()}
  if(acerta(22.6,21,34)||acerta(23,21,34)){const p=gente[eu];if(Math.hypot(p.vx-23,p.vy-21)<=4)manda({t:'porta'});else irAte(22,21,()=>manda({t:'porta'}));return trata()}
  if(acerta(1,5,26)){painelRadio();return trata()}
  if(acerta(22,1,36)){painelTv();return trata()}
  if(acerta(17,7,34)||acerta(17,8,34)){painelQuadro();return trata()}
  if(acerta(2,11,36)||acerta(3,11,36)){irAte(2,10,()=>manda({t:'lanche'}));return trata()}
  if(acerta(1,10,22)){irAte(2,10,()=>{manda({t:'bolo'});if(mundo.bolo)aviso('Ainda tem bolo na mesa!')});return trata()}
  for(const o of MAPA.objs)if(o.t==='mesa'&&o.x>=18&&o.y<17&&[0,1].some(i=>acerta(o.x+i,o.y,26))){painelMesa(o);return trata()}
  return false}

// ---------- painéis ----------
const painel=document.createElement('div');painel.id='painel';document.body.append(painel);
let aberto='';
function abre(nome,titulo){aberto=nome;painel.innerHTML='';const b=document.createElement('b');b.textContent=titulo;painel.append(b);painel.style.display='flex';$('menu').style.display='none'}
function botao(txt,f,onde=painel){const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=f;onde.append(b);return b}
const fecha=()=>{if(aberto==='turno')manda({t:'turnoSair'});if(aberto==='escolha'){manda({t:'pegaNao'});if(missao)missao.pausa=true}aberto='';painel.style.display='none'};
function painelRadio(){abre('radio','📻 Rádio da cozinha');ESTACOES.forEach((n,i)=>botao((mundo.radio===i?'▶ ':'')+n,()=>{manda({t:'radio',n:i});fecha()}));botao('Fechar',fecha)}
const venceuVelha=b=>[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(([a,c,d])=>b[a]&&b[a]===b[c]&&b[a]===b[d]);
function painelTv(){const tv=mundo.tv,nome=i=>gente[tv.j[i]]?.nome||'vago';abre('tv','📺 Jogo da velha');
  const i=document.createElement('div');i.textContent=`X: ${nome(0)}  |  O: ${nome(1)}`;painel.append(i);
  const d=document.createElement('div');d.className='velha';painel.append(d);tv.b.forEach((v,n)=>botao(v||' ',()=>manda({t:'tvJogar',i:n}),d));
  if(tv.j.includes(eu)){const s=document.createElement('div');s.textContent=!tv.j[0]||!tv.j[1]?'Esperando o outro jogador':venceuVelha(tv.b)?(nome(tv.vez)+' venceu! 🏆'):tv.b.every(Boolean)?'Deu velha!':tv.j[tv.vez]===eu?'Sua vez':'Vez de '+nome(tv.vez);painel.append(s);if(venceuVelha(tv.b)||tv.b.every(Boolean))botao('Nova partida',()=>manda({t:'tvZerar'}));botao('Sair do jogo',()=>manda({t:'tvSair'}))}
  else if(tv.j.includes(0))botao('Jogar',()=>manda({t:'tvEntrar'}));
  botao('Fechar',fecha)}
let tela=null;
const traco=r=>{if(!tela)return;const x=tela.getContext('2d');x.strokeStyle=r[4];x.lineWidth=r[4]==='#ffffff'?16:3;x.lineCap='round';x.beginPath();x.moveTo(r[0],r[1]);x.lineTo(r[2],r[3]);x.stroke()};
function painelQuadro(){abre('quadro','🖊️ Quadro branco');tela=document.createElement('canvas');tela.width=360;tela.height=240;painel.append(tela);mundo.quadro.forEach(traco);
  let cor='#222222',ant=null;const barra=document.createElement('div');painel.append(barra);
  for(const[txt,v]of[['⚫','#222222'],['🔴','#d62828'],['🔵','#2456c9'],['🟢','#2e7d46'],['🧽','#ffffff']])botao(txt,()=>cor=v,barra);
  const pos=e=>{const r=tela.getBoundingClientRect();return[(e.clientX-r.left)*360/r.width,(e.clientY-r.top)*240/r.height].map(n=>Math.max(0,Math.min(360,Math.round(n))))};
  tela.onpointerdown=e=>{ant=pos(e);tela.setPointerCapture(e.pointerId);manda({t:'risco',r:[...ant,...ant],cor})};
  tela.onpointermove=e=>{if(!ant)return;const n=pos(e);if(Math.hypot(n[0]-ant[0],n[1]-ant[1])<4)return;manda({t:'risco',r:[...ant,...n],cor});ant=n};
  tela.onpointerup=tela.onpointercancel=()=>ant=null;
  {const b=botao('Apagar tudo',()=>{if(b.dataset.certo){manda({t:'apagar'});delete b.dataset.certo;b.textContent='Apagar tudo'}else{b.dataset.certo=1;b.textContent='Apagar mesmo?';setTimeout(()=>{delete b.dataset.certo;b.textContent='Apagar tudo'},3000)}})}botao('Recuperar',()=>manda({t:'desfaz'}));botao('Fechar',fecha)}
function painelMesa(o){const dono=Object.values(gente).find(p=>p.mesa&&p.mesa.x===o.x&&p.mesa.y===o.y);
  if(dono&&dono.id!==eu){abre('mesa','Mesa de '+dono.nome);botao('Fechar',fecha);return}
  abre('mesa',dono?'Sua mesa':'Fazer desta a minha mesa');const marcadas=new Set(dono?minhaMesa?.deco||[]:['planta']);
  for(const[k,n]of[['planta','🪴 Plantinha'],['foto','🖼️ Porta-retrato'],['caneca','☕ Caneca'],['boneco','🧸 Bonequinho'],...conta.itens.filter(k=>MAPA.loja[k]?.[0]==='deco').map(k=>[k,'⭐ '+MAPA.loja[k][1]])]){const l=document.createElement('label'),cx=document.createElement('input');cx.type='checkbox';cx.checked=marcadas.has(k);cx.onchange=()=>cx.checked?marcadas.add(k):marcadas.delete(k);l.append(cx,' '+n);painel.append(l)}
  botao('💼 Trabalhar nesta mesa',()=>{fecha();trabalhar(o)}).className='forte';
  botao('Salvar enfeites',()=>{minhaMesa={x:o.x,y:o.y,deco:[...marcadas]};guardaMesa();manda({t:'mesa',mesa:minhaMesa});fecha()});
  if(dono)botao('Liberar mesa',()=>{minhaMesa=null;guardaMesa();manda({t:'mesa',mesa:null});fecha()});botao('Fechar',fecha)}
function menuExtra(m,o){botao('🤫 Cochichar',()=>{m.style.display='none';const t=prompt('Cochichar para '+o.nome+':');if(t&&t.trim())manda({t:'cochicho',alvo:o.id,texto:t.trim()})},m)}

// ---------- barra do alto ----------
const status=document.createElement('select');for(const[v,n]of[['','🟢 Disponível'],['Ocupado','⛔ Ocupado'],['Almoçando','🍛 Almoçando'],['Volto já','⏳ Volto já']])status.add(new Option(n,v));
status.setAttribute('aria-label','Seu status');status.onchange=()=>{manda({t:'status',s:status.value});status.blur()};$('topo').append(status);
botao('🔊',function(){mudo=!mudo;this.textContent=mudo?'🔇':'🔊'},$('topo'));

// ---------- mensagens do servidor ----------
function extraMsg(m,p){
  if(m.t==='nao')quer=null;
  if(m.t==='oi'){mundo=m.mundo;MAPA.porta(mundo.porta);if(status.value)manda({t:'status',s:status.value})}
  if(m.t==='status'&&p)p.status=m.s;
  if(m.t==='mesa'&&p)p.mesa=m.mesa;
  if(m.t==='cochicho'){const a=gente[m.alvo];if(p&&a){aviso(`🤫 ${p.nome} → ${a.nome}: ${m.texto}`);if(m.alvo===eu)som.chat()}}
  if(m.t==='fala'&&m.id!==eu)som.chat();
  if(m.t==='radio'){mundo.radio=m.n;passoRadio=0;if(p)aviso(`📻 ${p.nome}: ${ESTACOES[m.n]}`)}
  if(m.t==='porta'){mundo.porta=m.f;MAPA.porta(m.f);som.porta();if(p)aviso(p.nome+(m.f?' fechou':' abriu')+' a porta do chefe')}
  if(m.t==='chuva'){mundo.chuva=m.c;aviso(m.c?'🌧️ Começou a chover':'⛅ A chuva passou')}
  if(m.t==='poca'){mundo.poca=m.poca;if(m.poca)aviso('💧 O ar-condicionado do salão está pingando');else if(p)aviso(p.nome+' secou a poça 🧹')}
  if(m.t==='bolo'){mundo.assando=m.assando;mundo.bolo=m.bolo;if(m.id&&p)aviso(p.nome+' colocou um bolo no forno');
    else if(m.comeu){const q=gente[m.comeu];if(q){q.emo='🍰';q.emoAte=performance.now()+3000}}else if(m.bolo){som.ding();aviso('🎂 Tem bolo na cozinha!')}}
  if(m.t==='tv'){mundo.tv=m.tv;if(aberto==='tv')painelTv()}
  if(m.t==='risco'){mundo.quadro.push(m.r);if(mundo.quadro.length>1500)mundo.quadro.shift();if(aberto==='quadro')traco(m.r)}
  if(m.t==='quadro'){mundo.quadro=m.q;if(aberto==='quadro')mundo.quadro.forEach(traco);if(p)aviso(p.nome+' recuperou o quadro')}
  if(m.t==='apagar'){if(p)aviso('🧽 '+p.nome+' apagou o quadro');mundo.quadro=[];if(aberto==='quadro'&&tela)tela.getContext('2d').clearRect(0,0,360,240)}
  if(m.t==='carinho')som.latido();
  if(m.t==='impressora'){if(m.id)som.tapa();else som.impressora()}}
