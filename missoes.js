// Pontos, cargos, missões, conferência de processos e ventania
let missao=null,alertaAte=0,ventoFim=0,turno=null;const pedidos=new Set();
function avisoGrande(txt,ms=4000){alerta(txt,true);alertaAte=performance.now()+ms}
const el=(tag,txt,onde,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;if(onde)onde.append(e);return e};

// ---------- cartão de pontos ----------
function pintaFicha(){const n=MAPA.nivel(meusPontos),[cargo,min]=MAPA.niveis[n-1],prox=MAPA.niveis[n];$('nivel').textContent=n;$('cargo').textContent=cargo;
  $('prog').style.width=(prox?(meusPontos-min)/(prox[1]-min)*100:100)+'%';$('pts').textContent=prox?`${meusPontos} pontos, faltam ${prox[1]-meusPontos}`:meusPontos+' pontos'}
$('ficha').onclick=()=>manda({t:'ranking'});

// ---------- cartão de missão ----------
function pintaMissao(){const c=$('missao');c.innerHTML='';
  if(!missao){el('b','Trabalho não falta',c);el('div','Entregue documentos ou confira processos para subir de cargo.',c,'dica');const l=el('div','',c,'linha');
    const a=el('button','📋 Missão',l,'forte');a.onclick=()=>manda({t:'missao'});const b=el('button','💼 Processos',l,'fraco');b.onclick=()=>trabalhar();return}
  el('b',missao.titulo,c);el('div',missao.passo.txt,c);const f=el('span','',c,'barra');missao.barra=el('i','',f);
  const l=el('div','',c,'linha');const a=el('button','Ir até lá',l,'forte');a.onclick=()=>irPara(missao.passo.x,missao.passo.y);const b=el('button','Desistir',l,'fraco');b.onclick=()=>manda({t:'desiste'})}
setInterval(()=>{const p=gente[eu];if(!p)return;
  if(missao){const r=missao.fim-performance.now();missao.barra.style.width=Math.max(0,r/missao.seg/10)+'%';
    if(Math.hypot(p.vx-missao.passo.x,p.vy-missao.passo.y)<=1.2)manda({t:'passo'})}
  if(mundo.vento)for(const q of mundo.vento.papeis)if(!pedidos.has(q.i)&&Math.hypot(p.vx-q.x,p.vy-q.y)<.9){pedidos.add(q.i);setTimeout(()=>pedidos.delete(q.i),400);manda({t:'papel',i:q.i})}
  if(mundo.vento)alerta(`🌬️ Ventania no salão! Junte os papéis: faltam ${mundo.vento.papeis.length} (${Math.max(0,Math.ceil((ventoFim-performance.now())/1000))}s)`,true);
},150);

// ---------- desenho na cena ----------
function missaoLista(l,t){if(mundo.vento)for(const q of mundo.vento.papeis)l.push({k:q.x+q.y+.01,f:()=>{const z=5+Math.abs(Math.sin(t/260+q.i))*9,s=Math.sin(t/300+q.i*2)*.12;
  poli([iso(q.x+.3,q.y+.3),iso(q.x+.75,q.y+.3),iso(q.x+.75,q.y+.75),iso(q.x+.3,q.y+.75)],'rgba(0,0,0,.2)');poli([iso(q.x+.2+s,q.y+.25,z),iso(q.x+.8,q.y+.2+s,z+2),iso(q.x+.8-s,q.y+.8,z),iso(q.x+.2,q.y+.8-s,z+3)],'#fffdf5');
  g.strokeStyle='#8fa6b5';g.lineWidth=.9;for(let i=1;i<4;i++){g.beginPath();g.moveTo(...iso(q.x+.3,q.y+.2+i*.14,z+1.5));g.lineTo(...iso(q.x+.7,q.y+.2+i*.14,z+1.5));g.stroke()}}})}
function missaoCena(t){if(!missao||!eu)return;const{x,y}=missao.passo,[a,b]=iso(x+.5,y+.5),pulo=Math.abs(Math.sin(t/280))*9;
  g.strokeStyle='#f0cb5b';g.lineWidth=2.5;const f=t/900%1;g.globalAlpha=1-f;g.beginPath();g.ellipse(a,b,8+f*20,4+f*10,0,0,7);g.stroke();g.globalAlpha=1;
  const seta=()=>{g.beginPath();g.moveTo(-9,-12);g.lineTo(9,-12);g.lineTo(0,2);g.closePath();g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#17352a';g.stroke();g.fillStyle='#f0cb5b';g.fill()};
  g.save();g.translate(a,b-44-pulo);seta();g.restore();
  // destino fora da tela: seta na borda
  const sx=(a-vis.x)*Z+L/2,sy=(b-30-vis.y)*Z+A/2,topo=L<700?250:80,x2=Math.max(40,Math.min(L-40,sx)),y2=Math.max(topo,Math.min(A-110,sy));
  if(x2!==sx||y2!==sy){g.save();g.setTransform(D,0,0,D,0,0);g.translate(x2,y2);g.rotate(Math.atan2(sy-y2,sx-x2)-Math.PI/2);g.scale(1.5,1.5);seta();g.restore()}}
function missaoMapa(ponto,e,t){if(missao)ponto(missao.passo.x,missao.passo.y,'#e63946',e*(1.1+Math.abs(Math.sin(t/250))*.8));if(mundo.vento)for(const q of mundo.vento.papeis)ponto(q.x,q.y,'#fff',e*.6)}
function missaoClique(acerta){if(missao&&acerta(missao.passo.x,missao.passo.y,62)){tarefa='';pegar=false;irPara(missao.passo.x,missao.passo.y);return true}return false}

// ---------- minijogo: conferir processos na mesa ----------
function trabalhar(o){const ocup=m=>Object.values(gente).some(p=>p.id!==eu&&p.x===m.x&&p.y===m.y+1),mesas=MAPA.objs.filter(m=>m.t==='mesa'&&m.x>=18&&m.y<17);
  const m=o||mesas.find(m=>minhaMesa&&m.x===minhaMesa.x&&m.y===minhaMesa.y&&!ocup(m))||mesas.find(m=>!ocup(m)&&!Object.values(gente).some(p=>p.mesa&&p.mesa.x===m.x&&p.mesa.y===m.y))||mesas.find(m=>!ocup(m));
  if(m)irAte(m.x,m.y+1,regrasTurno)}
function regrasTurno(){abre('regras','💼 Conferência de processos');el('p','Você tem 45 segundos. Defira só o processo que cumpre tudo:',painel);
  const u=el('ul','',painel);u.style.margin='0';for(const t of['Está assinado','Matrícula com 6 números','No máximo 30 dias','A data existe no calendário'])el('li',t,u);
  el('p','Cada acerto vale 2 pontos e cada erro tira 1. O máximo por rodada é 40.',painel,'regras');botao('Começar',()=>manda({t:'turno'})).className='forte';botao('Agora não',fecha)}
function pintaCarta(m){const c=m.c;aberto='turno';abre('turno','💼 Conferência de processos');turno={fim:performance.now()+m.resta};
  const topo=el('div','',painel);turno.placar=topo;turno.texto=`✅ ${m.certo}   ❌ ${m.erro}`;
  const p=el('div','',painel,'papel'+(m.ok===undefined?'':m.ok?' certo':' errado'));el('h3',c.tipo,p);const d=el('dl','',p);
  for(const[k,v]of[['Servidor',c.nome],['Matrícula',c.mat],['Início',c.data],['Duração',c.dias+(c.dias>1?' dias':' dia')]]){el('dt',k,d);el('dd',v,d)}
  el('dt','Assinatura',d);el('dd',c.assin?c.nome:'(em branco)',d,c.assin?'ass':'');
  const b=el('div','',painel,'dupla');botao('↩ Devolver',()=>decide(false),b).className='nao';botao('✔ Deferir',()=>decide(true),b).className='forte';
  el('p',m.ok===undefined?'Teclas: ← devolve, → defere.':(m.ok?'Acertou o anterior: ':'Errou o anterior: ')+m.era+'.',painel,'regras');relogio()}
function decide(ok){if(!turno||turno.espera)return;turno.espera=true;setTimeout(()=>{if(turno)turno.espera=false},400);manda({t:'decide',ok})}
function relogio(){if(aberto==='turno'&&turno)turno.placar.textContent=`⏱ ${Math.max(0,Math.ceil((turno.fim-performance.now())/1000))}s   ${turno.texto}`}
setInterval(relogio,200);
addEventListener('keydown',e=>{if(aberto!=='turno'||e.repeat)return;if(e.key==='ArrowLeft')decide(false);if(e.key==='ArrowRight')decide(true)});

// ---------- mensagens do servidor ----------
function missaoMsg(m,p){
  if(m.t==='oi'){missao=null;ventoFim=performance.now()+(m.mundo.vento?.resta||0);meusPontos=gente[eu].pontos;pintaFicha();pintaMissao();pintores.forEach(f=>f());
    if(!lembra('semapGuia')){lembra('semapGuia','1');avisoGrande(L<700?'Toque no chão para andar e nos objetos para usar':'Ande com o mouse ou as setas. Clique nos objetos para usar',7000)}}
  if(m.t==='ficha')lembra('semapFicha',m.ficha);
  if(m.t==='pontos'&&p){const era=MAPA.nivel(p.pontos||0),n=MAPA.nivel(m.pontos);p.pontos=m.pontos;flutua(p.vx+.5,p.vy+.5,'+'+m.ganho);
    if(p.id===eu){meusPontos=m.pontos;pintaFicha();if(m.motivo)som.moeda()}
    if(n>era){confete(p.vx+.5,p.vy+.5,80);som.ding();const c=MAPA.niveis[n-1][0];aviso(`🏅 ${p.nome} virou ${c}`);
      if(p.id===eu){const solta=Object.values(MAPA.trava).flatMap(v=>Object.entries(v)).filter(([,l])=>l===n).map(([k])=>(bonito[k]||k).toLowerCase());avisoGrande(`🏅 Promoção! Agora você é ${c}.`+(solta.length?` Liberou: ${solta.join(', ')}.`:''),6000);pintores.forEach(f=>f())}}}
  if(m.t==='missao'){missao=m.m&&{...m.m,fim:performance.now()+m.m.resta};pintaMissao();if(missao){if(missao.i)som.papel();else som.chat()}}
  if(m.t==='missaoOk')avisoGrande(m.rapido?`✅ ${m.titulo}: no prazo! +15`:`✅ ${m.titulo}: entregue com atraso. +10`,3500);
  if(m.t==='carrega'&&p)p.carrega=m.c;
  if(m.t==='carta'){if(m.ok!==undefined)m.ok?som.papel():som.erro();pintaCarta(m)}
  if(m.t==='turnoFim'){turno=null;if(aberto==='turno'){abre('fim','Fim da rodada');el('p',`${m.certo} certos e ${m.erro} errados: ${m.pts} pontos.`,painel);botao('Jogar de novo',()=>manda({t:'turno'})).className='forte';botao('Fechar',fecha)}}
  if(m.t==='vento'){mundo.vento={papeis:m.papeis};ventoFim=performance.now()+m.resta;pedidos.clear();som.alarme();tremor=5;aviso('🌬️ Ventania! Os papéis voaram pelo salão')}
  if(m.t==='papel'&&mundo.vento){mundo.vento.papeis=mundo.vento.papeis.filter(q=>q.i!==m.i);if(m.id===eu)som.papel()}
  if(m.t==='ventoFim'){mundo.vento=null;const q=gente[m.id];if(q)confete(q.vx+.5,q.vy+.5,60);avisoGrande(q?`🏆 ${q.nome} juntou mais papéis (${m.n}) e ganhou +10`:'Ninguém juntou os papéis. Sobrou para a limpeza!',5000)}
  if(m.t==='ranking'){abre('ranking','🏆 Ranking do setor');const l=el('div','',painel,'rank');m.l.forEach((r,i)=>{const c=r.nome===gente[eu]?.nome?'eu':'';el('span',['🥇','🥈','🥉'][i]||i+1+'º',l,c);el('span',`${r.nome}, ${MAPA.niveis[MAPA.nivel(r.pontos)-1][0]}`,l,c);el('span',r.pontos+'',l,c)});
    el('p','Consertar a impressora e secar a poça também dão pontos.',painel,'regras');botao('Fechar',fecha)}}
requestAnimationFrame(quadro);
