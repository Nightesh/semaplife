// Pontos, cargos, missões, conferência de processos e ventania
let missao=null,alertaAte=0,ventoFim=0,turno=null;const pedidos=new Set();
function avisoGrande(txt,ms=4000){alerta(txt,true);alertaAte=performance.now()+ms}
const el=(tag,txt,onde,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;if(onde)onde.append(e);return e};

// ---------- cartão de pontos ----------
function pintaFicha(){const n=MAPA.nivel(meusPontos),[cargo,min]=MAPA.niveis[n-1],prox=MAPA.niveis[n];$('nivel').textContent=n;$('cargo').textContent=cargo;
  $('prog').style.width=(prox?(meusPontos-min)/(prox[1]-min)*100:100)+'%';$('pts').textContent=prox?`${meusPontos} pontos, faltam ${prox[1]-meusPontos}`:meusPontos+' pontos';$('bLoja').title=`Lojinha: ${conta.saldo} moedas`}
$('ficha').onclick=()=>manda({t:'ranking'});

// ---------- cartão de missão ----------
let recolhida=lembra('semapRecolhe')==='1'||(L<700&&lembra('semapRecolhe')===null),mostraRota=true,rota=[];
function pintaMissao(){const c=$('missao');c.innerHTML='';const topo=el('div','',c,'topoM');el('b',missao?missao.titulo:'Trabalho',topo);
  const d=el('button',recolhida?'▾':'▴',topo);d.title=recolhida?'Abrir':'Recolher';d.onclick=()=>{recolhida=!recolhida;lembra('semapRecolhe',recolhida?'1':'0');pintaMissao()};
  if(!missao){if(recolhida)return;el('div','Entregue documentos ou confira processos para subir de cargo.',c,'dica');const l=el('div','',c,'linha');
    const a=el('button','📋 Missão',l,'forte');a.onclick=()=>manda({t:'missao'});const b=el('button','💼 Processos',l,'fraco');b.onclick=()=>trabalhar();return}
  el('div',missao.passo.txt,c);const f=el('span','',c,'barra');missao.barra=el('i','',f);if(recolhida)return;
  if(missao.dupla)el('div','👥 Fique junto de um colega',c);
  const l=el('div','',c,'linha');const a=el('button',mostraRota?'Esconder caminho':'Mostrar caminho',l,'forte');a.onclick=()=>{mostraRota=!mostraRota;pintaMissao()};const b=el('button','Desistir',l,'fraco');b.onclick=()=>manda({t:'desiste'})}
setInterval(()=>{const p=gente[eu];rota=missao&&mostraRota&&p?MAPA.caminho([Math.round(p.vx),Math.round(p.vy)],[missao.passo.x,missao.passo.y],true)||[]:[]},300);
function missaoChao(t){const q=t/140;rota.forEach(([x,y],i)=>{if(i%2||!naTela(x,y))return;const f=.45+.45*Math.max(0,Math.sin(q-i*.5));g.fillStyle=`rgba(240,203,91,${f})`;g.strokeStyle='rgba(23,53,42,.45)';g.lineWidth=1;g.beginPath();g.ellipse(...iso(x+.5,y+.5),5.5,2.8,0,0,7);g.fill();g.stroke()})}
function painelOfertas(l){abre('ofertas','📋 Escolha uma missão');const d=el('div','',painel,'ofertas');l.forEach((o,i)=>{const b=el('button','',d);el('span',(o.dupla?'👥 ':'')+o.titulo,b);el('i','+'+o.pts,b);el('small',`Buscar ${o.de}, levar ${o.para}`+(o.dupla?'. Precisa de um colega, os dois ganham':''),b);b.onclick=()=>{manda({t:'aceita',i});fecha()}});
  el('p','Atrasou, vale 60%. Item errado tira 6 segundos.',painel,'regras');botao('Agora não',fecha)}
function painelEscolha(m){abre('escolha','Qual destes é o certo?');el('p','Leia o pedido no cartão da missão antes de pegar.',painel,'regras');const d=el('div','',painel,'ofertas');m.op.forEach((o,i)=>{const b=el('button',o,d);b.onclick=()=>{aberto='';fecha();manda({t:'pega',i})}});botao('Voltar',fecha)}
setInterval(()=>{const p=gente[eu];if(!p)return;
  if(missao){const r=missao.fim-performance.now();missao.barra.style.width=Math.max(0,r/missao.seg/10)+'%';
    const perto=Math.hypot(p.vx-missao.passo.x,p.vy-missao.passo.y)<=1.2;if(!perto)missao.pausa=false;else if(!missao.pausa&&aberto!=='escolha'&&performance.now()-(missao.pediu||0)>500){missao.pediu=performance.now();manda({t:'passo'})}}
  if(mundo.ev)evAviso();
  if(mundo.vento)for(const q of mundo.vento.papeis)if(!pedidos.has(q.i)&&Math.hypot(p.vx-q.x,p.vy-q.y)<.9){pedidos.add(q.i);setTimeout(()=>pedidos.delete(q.i),400);manda({t:'papel',i:q.i})}
  if(mundo.vento)alerta(`🌬️ Ventania no salão! Junte os papéis: faltam ${mundo.vento.papeis.length} (${Math.max(0,Math.ceil((ventoFim-performance.now())/1000))}s)`,true);
},150);

// ---------- desenho na cena ----------
const EV={luz:s=>`⚡ Faltou luz! Alguém religue o disjuntor na passagem (${s}s)`,festa:s=>`🎂 Festa surpresa para ${mundo.ev.nome}! Todos na cozinha (${s}s)`,visita:s=>`🎩 O prefeito vem aí! Sente em uma mesa do salão (${s}s)`};
const evResta=()=>mundo.ev?mundo.ev.fim-performance.now():0;
function evAviso(){const s=Math.max(0,Math.ceil(evResta()/1000));alerta(EV[mundo.ev.tipo](s),mundo.ev.tipo!=='luz');
  if(mundo.ev.tipo==='visita'&&!npc&&s<=14){npc={id:-1,...MAPA.cores,cor:'#24304f',calca:'#24304f',tinta:'#777777',cabelo:'curto',roupa:'social',rosto:'nada',chapeu:'nada',extra:'nada',mao:'nada',vx:20,vy:27,rota:caminho([20,27],[23,9])}}}
function missaoLista(l,t){
  if(mundo.ev?.tipo==='luz')l.push({k:13+10+.6,f:()=>{caixa(14.02,10.2,.12,.6,16,'#8d949a',6);caixa(14.15,10.35,.02,.3,8,t%500<250?'#ff3b30':'#f0cb5b',10)}});
  if(mundo.ev?.tipo==='festa')for(let i=0;i<9;i++){const x=2+i*1.2,y=6+(i%3)*1.6;l.push({k:x+y,f:()=>{const[a,b]=iso(x,y,44+Math.sin(t/500+i)*4);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.7;g.beginPath();g.moveTo(a,b+7);g.lineTo(a+Math.sin(t/400+i)*2,b+28);g.stroke();bola(a,b,7,['#e63946','#f0cb5b','#2f86b8','#3fa34d'][i%4],.85);bola(a-2,b-2.5,1.8,'rgba(255,255,255,.6)',1)}})}
  if(mundo.vento)for(const q of mundo.vento.papeis)l.push({k:q.x+q.y+.01,f:()=>{const z=5+Math.abs(Math.sin(t/260+q.i))*9,s=Math.sin(t/300+q.i*2)*.12;
  poli([iso(q.x+.3,q.y+.3),iso(q.x+.75,q.y+.3),iso(q.x+.75,q.y+.75),iso(q.x+.3,q.y+.75)],'rgba(0,0,0,.2)');poli([iso(q.x+.2+s,q.y+.25,z),iso(q.x+.8,q.y+.2+s,z+2),iso(q.x+.8-s,q.y+.8,z),iso(q.x+.2,q.y+.8-s,z+3)],'#fffdf5');
  g.strokeStyle='#8fa6b5';g.lineWidth=.9;for(let i=1;i<4;i++){g.beginPath();g.moveTo(...iso(q.x+.3,q.y+.2+i*.14,z+1.5));g.lineTo(...iso(q.x+.7,q.y+.2+i*.14,z+1.5));g.stroke()}}})}
const alvoSeta=()=>mundo.ev?.tipo==='luz'?{x:14,y:10}:missao?.passo;
function missaoCena(t){const alvo=alvoSeta();if(!alvo||!eu)return;const{x,y}=alvo,[a,b]=iso(x+.5,y+.5),pulo=Math.abs(Math.sin(t/280))*9;
  g.strokeStyle='#f0cb5b';g.lineWidth=2.5;const f=t/900%1;g.globalAlpha=1-f;g.beginPath();g.ellipse(a,b,8+f*20,4+f*10,0,0,7);g.stroke();g.globalAlpha=1;
  const seta=()=>{g.beginPath();g.moveTo(-9,-12);g.lineTo(9,-12);g.lineTo(0,2);g.closePath();g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#17352a';g.stroke();g.fillStyle='#f0cb5b';g.fill()};
  g.save();g.translate(a,b-44-pulo);seta();g.restore();
  // destino fora da tela: seta na borda
  const sx=(a-vis.x)*Z+L/2,sy=(b-30-vis.y)*Z+A/2,topo=L<700?250:80,x2=Math.max(40,Math.min(L-40,sx)),y2=Math.max(topo,Math.min(A-110,sy));
  if(x2!==sx||y2!==sy){g.save();g.setTransform(D,0,0,D,0,0);g.translate(x2,y2);g.rotate(Math.atan2(sy-y2,sx-x2)-Math.PI/2);g.scale(1.5,1.5);seta();g.restore()}}
function missaoMapa(ponto,e,t){if(missao)ponto(missao.passo.x,missao.passo.y,'#e63946',e*(1.1+Math.abs(Math.sin(t/250))*.8));if(mundo.ev?.tipo==='luz')ponto(14,10,'#f0cb5b',4);if(mundo.vento)for(const q of mundo.vento.papeis)ponto(q.x,q.y,'#fff',e*.6)}
function missaoClique(acerta){
  if(mundo.ev?.tipo==='luz'&&acerta(14,10,40)){irAte(14,10,()=>manda({t:'disjuntor'}));return true}
  if(acerta(25,26,26)||acerta(26,26,26)){if(eup().moto)manda({t:'moto'});else irAte(24,26,()=>manda({t:'moto'}));return true}
  if(acerta(bolinha.vx,bolinha.vy,22)){const p=eup(),chuta=()=>{const q=eup();manda({t:'chuta',dx:bolinha.x-q.vx,dy:bolinha.y-q.vy})};if(Math.hypot(p.vx-bolinha.x,p.vy-bolinha.y)<2.1&&(p.vx!==bolinha.x||p.vy!==bolinha.y))chuta();else{const v=vizinho(bolinha.x,bolinha.y);irAte(v[0],v[1],chuta)}return true}
  if(missao&&acerta(missao.passo.x,missao.passo.y,62)){tarefa='';pegar=false;irPara(missao.passo.x,missao.passo.y);return true}return false}

// ---------- minijogo: conferir processos na mesa ----------
function trabalhar(o){const ocup=m=>Object.values(gente).some(p=>p.id!==eu&&p.x===m.x&&p.y===m.y+1),mesas=MAPA.objs.filter(m=>m.t==='mesa'&&m.x>=18&&m.y<17);
  const m=o||mesas.find(m=>minhaMesa&&m.x===minhaMesa.x&&m.y===minhaMesa.y&&!ocup(m))||mesas.find(m=>!ocup(m)&&!Object.values(gente).some(p=>p.mesa&&p.mesa.x===m.x&&p.mesa.y===m.y))||mesas.find(m=>!ocup(m));
  if(m)irAte(m.x,m.y+1,regrasTurno)}
function regrasTurno(){manda({t:'regras'})}
const REGRAS=['Está assinado','Matrícula com 6 números','No máximo 30 dias','A data existe no calendário','Diárias: no máximo 10 dias','Licença-prêmio: só para efetivo','Férias não passam de 31/12'];
function painelRegras(m){abre('regras','💼 Conferência de processos, fase '+m.fase);el('p','Você tem 45 segundos. Defira só o processo que cumpre tudo:',painel);
  const u=el('ul','',painel);REGRAS.slice(0,3+m.fase).forEach((t,i)=>el('li',t+(i>3?' (nova regra)':''),u));
  el('p','Acerto vale 2, erro tira 3, e cada 5 acertos seguidos dão +3. As regras são do jogo e aumentam com seu cargo.',painel,'regras');
  if(m.espera>0)el('p',`Descanse ${Math.ceil(m.espera/1000)} segundos antes da próxima rodada.`,painel);else botao('Começar',()=>manda({t:'turno'})).className='forte';botao('Agora não',fecha)}
function pintaCarta(m){const c=m.c;abre('turno','💼 Conferência de processos');turno={fim:performance.now()+m.resta};
  const topo=el('div','',painel);turno.placar=topo;turno.texto=`✅ ${m.certo}   ❌ ${m.erro}   🔥 ${m.seq}`;
  const p=el('div','',painel,'papel'+(m.ok===undefined?'':m.ok?' certo':' errado'));el('h3',c.tipo,p);const d=el('dl','',p);
  for(const[k,v]of[['Servidor',c.nome],['Vínculo',c.vinculo],['Matrícula',c.mat],['Início',c.data],['Duração',c.dias+(c.dias>1?' dias':' dia')]]){el('dt',k,d);el('dd',v,d)}
  el('dt','Assinatura',d);el('dd',c.assin?c.nome:'(em branco)',d,c.assin?'ass':'');
  const b=el('div','',painel,'dupla');botao('↩ Devolver',()=>decide(false),b).className='nao';botao('✔ Deferir',()=>decide(true),b).className='forte';
  el('p',m.ok===undefined?'Teclas: ← devolve, → defere.':(m.ok?'Acertou o anterior: ':'Errou o anterior: ')+m.era+'.'+(m.bonus?` Sequência de 5: +${m.bonus}!`:''),painel,'regras');relogio()}
function decide(ok){if(!turno||turno.espera)return;turno.espera=true;setTimeout(()=>{if(turno)turno.espera=false},700);manda({t:'decide',ok})}
function relogio(){if(aberto==='turno'&&turno)turno.placar.textContent=`⏱ ${Math.max(0,Math.ceil((turno.fim-performance.now())/1000))}s   ${turno.texto}`}
setInterval(relogio,200);
addEventListener('keydown',e=>{if(aberto!=='turno'||e.repeat)return;if(e.key==='ArrowLeft')decide(false);if(e.key==='ArrowRight')decide(true)});

// ---------- mensagens do servidor ----------
function missaoMsg(m,p){
  if(m.t==='oi'){missao=null;ventoFim=performance.now()+(m.mundo.vento?.resta||0);meusPontos=gente[eu].pontos;pintaFicha();pintaMissao();pintores.forEach(f=>f());
    if(!lembra('semapGuia')){lembra('semapGuia','1');avisoGrande(L<700?'Toque no chão para andar e nos objetos para usar':'Ande com o mouse ou as setas. Clique nos objetos para usar',7000)}}
  if(m.t==='oi'){Object.assign(bolinha,{x:m.bola.x,y:m.bola.y,vx:m.bola.x,vy:m.bola.y});temAdmin=m.temAdmin;souAdmin=false;npc=null;if(m.mundo.ev)mundo.ev.fim=performance.now()+m.mundo.ev.resta}
  if(m.t==='conta'){conta={pontos:m.pontos,saldo:m.saldo,itens:m.itens};lembra('semapConta',JSON.stringify(conta));lembra('semapFicha9',m.ficha);pintaFicha();if(aberto==='loja')painelLoja()}
  if(m.t==='nota'){aviso(m.txt);avisoGrande(m.txt,2800);if(m.ruim)som.erro()}
  if(m.t==='ofertas')painelOfertas(m.l);
  if(m.t==='escolha')painelEscolha(m);
  if(m.t==='regras')painelRegras(m);
  if(m.t==='comprou'){som.moeda();confete(eup().vx+.5,eup().vy+.5,30);pintores.forEach(f=>f());const i=MAPA.loja[m.k];avisoGrande(`🛍️ ${i[1]} é seu! `+(i[0]==='deco'?'Clique na sua mesa para colocar.':'Está em 👕 Visual.'),4500)}
  if(m.t==='admin'){souAdmin=true;painelAdmin()}
  if(m.t==='evento'){mundo.ev={...m.ev,fim:performance.now()+m.ev.resta};npc=null;som.alarme();aviso(EV[m.ev.tipo](Math.ceil(m.ev.resta/1000)));if(m.ev.tipo==='luz')tremor=4}
  if(m.t==='eventoFim'){mundo.ev=null;setTimeout(()=>npc=null,4000);if(m.n)som.ding();
    avisoGrande(m.tipo==='luz'?(m.n?`💡 ${m.nome} religou a luz! Todos ganharam pontos`:'💡 A luz voltou sozinha'):m.tipo==='festa'?`🎉 Parabéns, ${m.nome}! ${m.n} na festa, +8 cada`:m.n?`🎩 O prefeito gostou: ${m.n} na mesa, +10 cada`:'🎩 O prefeito não achou ninguém na mesa...',5000);if(m.tipo==='festa'&&m.n)confete(6.5,8,90)}
  if(m.t==='bola'){bolinha.x=m.x;bolinha.y=m.y;if(m.volta){bolinha.vx=m.x;bolinha.vy=m.y}else nota(150,.09,.12,'triangle');if(m.gol&&p){som.ding();confete(m.x+.5,m.y+.5,70);aviso('⚽ GOL de '+p.nome+'!');if(naTela(m.x,m.y,300))avisoGrande('⚽ GOOOL de '+p.nome+'!',2500)}}
  if(m.t==='pontos'&&p){const era=MAPA.nivel(p.pontos||0),n=MAPA.nivel(m.pontos);p.pontos=m.pontos;flutua(p.vx+.5,p.vy+.5,'+'+m.ganho);
    if(p.id===eu){meusPontos=m.pontos;pintaFicha();if(m.motivo)som.moeda()}
    if(n>era){confete(p.vx+.5,p.vy+.5,80);som.ding();const c=MAPA.niveis[n-1][0];aviso(`🏅 ${p.nome} virou ${c}`);
      if(p.id===eu){const solta=Object.values(MAPA.trava).flatMap(v=>Object.entries(v)).filter(([,l])=>l===n).map(([k])=>(bonito[k]||k).toLowerCase());avisoGrande(`🏅 Promoção! Agora você é ${c}.`+(solta.length?` Liberou: ${solta.join(', ')}.`:''),6000);pintores.forEach(f=>f())}}}
  if(m.t==='missao'){missao=m.m&&{...m.m,fim:performance.now()+m.m.resta};pintaMissao();if(missao){if(missao.i)som.papel();else som.chat()}}
  if(m.t==='missaoOk')avisoGrande(`✅ ${m.titulo}: ${m.rapido?'no prazo':'com atraso'}! +${m.pts}`+(m.chuva?' (guarda-chuva: +5)':''),3500);
  if(m.t==='carrega'&&p)p.carrega=m.c;
  if(m.t==='carta'){if(m.ok!==undefined)m.ok?som.papel():som.erro();pintaCarta(m)}
  if(m.t==='turnoFim'){turno=null;if(aberto==='turno'){abre('fim','Fim da rodada');el('p',`${m.certo} certos, ${m.erro} errados e ${m.bonus} de bônus: ${m.pts} pontos.`,painel);botao('Fechar',fecha)}}
  if(m.t==='vento'){mundo.vento={papeis:m.papeis};ventoFim=performance.now()+m.resta;pedidos.clear();som.alarme();tremor=5;aviso('🌬️ Ventania! Os papéis voaram pelo salão')}
  if(m.t==='papel'&&mundo.vento){mundo.vento.papeis=mundo.vento.papeis.filter(q=>q.i!==m.i);if(m.id===eu)som.papel()}
  if(m.t==='ventoFim'){mundo.vento=null;const q=gente[m.id];if(q)confete(q.vx+.5,q.vy+.5,60);avisoGrande(q?`🏆 ${q.nome} juntou mais papéis (${m.n}) e ganhou +10`:'Ninguém juntou os papéis. Sobrou para a limpeza!',5000)}
  if(m.t==='ranking')painelRanking(m,'semana')}

// ---------- ranking, lojinha, mapa, ajuda e administrador ----------
function painelRanking(m,qual){abre('ranking','🏆 Ranking do setor');const a=el('div','',painel,'abas2');for(const[k,n]of[['semana','Esta semana'],['geral','Geral']])botao(n,()=>painelRanking(m,k),a).className=k===qual?'sim':'';
  const l=el('div','',painel,'rank');m[qual].forEach((r,i)=>{const c=r.nome===gente[eu]?.nome?'eu':'';el('span',['🥇','🥈','🥉'][i]||i+1+'º',l,c);el('span',`${r.nome}, ${MAPA.niveis[MAPA.nivel(r.pontos)-1][0]}`,l,c);el('span',r.v+'',l,c)});
  if(!m[qual].length)el('p','Ninguém pontuou ainda. Pegue uma missão!',painel);el('p','A semana vira na segunda-feira.',painel,'regras');botao('Fechar',fecha)}
function painelLoja(){abre('loja','🛒 Lojinha');el('p',`Você tem ${conta.saldo} moedas. Cada ponto ganho vira uma moeda, e gastar não baixa seu cargo.`,painel);const d=el('div','',painel,'ofertas');d.style.cssText='max-height:46dvh;overflow:auto;padding:2px';
  for(const[k,[tipo,nome,preco]]of Object.entries(MAPA.loja)){const tem=conta.itens.includes(k),b=el('button','',d,tem?'tem':'');el('span',nome,b);el('i',tem?'✔ seu':'🪙 '+preco,b);el('small',{chapeu:'Na cabeça',rosto:'Rosto',extra:'Acessório',pet:'Bichinho',deco:'Para a sua mesa'}[tipo],b);b.disabled=tem||conta.saldo<preco;b.onclick=()=>{manda({t:'compra',k})}}
  botao('Fechar',fecha)}
const MAPS='https://www.google.com/maps/search/?api=1&query=';
function painelMapa(real){abre('mapa','🗺️ Bairro da SEMAP');const a=el('div','',painel,'abas2');botao('Mapa do jogo',()=>painelMapa(false),a).className=real?'':'sim';botao('Google Maps',()=>painelMapa(true),a).className=real?'sim':'';
  if(real){const f=el('iframe','',painel);f.title='Google Maps na SEMAP';f.loading='lazy';f.referrerPolicy='no-referrer-when-downgrade';f.src='https://www.google.com/maps?q=-3.279956,-60.184177&z=18&output=embed'}
  else{const d=el('div','',painel,'mapona'),cv=document.createElement('canvas'),m=mini(6),W=MAPA.X1-MAPA.X0,H=MAPA.Y1-MAPA.Y0;cv.width=m.width;cv.height=m.height;cv.getContext('2d').drawImage(m,0,0);d.append(cv);
    const poe=(t,x,y,c)=>{const s=el('span',t,d,c);s.style.left=(x-MAPA.X0)/W*100+'%';s.style.top=(y-MAPA.Y0)/H*100+'%'};
    for(const[n,x,y]of MAPA.pontos)poe(n,...(n==='SEMAP'?[15,12]:[x,y]));for(const[n,x,y]of[['Rua Rio Madeira',30,31.5],['Av. Cel. Jorge Teixeira',4,-12]])poe(n,x,y);if(gente[eu])poe('📍 Você',gente[eu].vx,gente[eu].vy,'voce')}
  const l=el('div','',painel,'links');for(const[n,,,la,lo]of MAPA.pontos){const a=el('a',n+' ↗',l);a.href=MAPS+la+','+lo;a.target='_blank';a.rel='noopener'}
  const c=el('p','Ruas e lugares: © ',painel,'credito'),o=el('a','OpenStreetMap',c);o.href='https://www.openstreetmap.org/copyright';o.target='_blank';o.rel='noopener';c.append(' e colaboradores. Distâncias reduzidas para o jogo, posições aproximadas.');botao('Fechar',fecha)}
let temAdmin=false,souAdmin=false;
function painelAjuda(){abre('ajuda','❓ Como jogar');const u=el('ul','',painel);u.style.cssText='max-height:52dvh;overflow:auto';
  for(const t of['Ande clicando no chão, com as setas ou WASD. Arraste para olhar em volta e use a roda ou a pinça para dar zoom.','Enter abre a conversa. Clique em um colega para cochichar, brincar ou dar café.','📋 Missão: escolha uma, pegue o item certo e siga os pontos amarelos. As 👥 precisam de dois.','💼 Processos: sente em uma mesa do salão e confira por 45 segundos.','🏍️ Moto na frente da SEMAP: dobra a velocidade. Clique nela de novo para guardar.','☕ O café dura 90 segundos e deixa você mais rápido.','☂️ Com guarda-chuva na mão, entrega na rua com chuva vale +5.','⚽ Clique na bola da quadra para chutar.','Eventos: ventania, falta de luz, festa e visita do prefeito. Siga o aviso no alto.','Impressora travada e poça valem 5 pontos.'])el('li',t,u);
  if(temAdmin)botao(souAdmin?'🛠️ Administração':'Sou administrador',()=>souAdmin?painelAdmin():pedeAdmin());botao('Fechar',fecha)}
function pedeAdmin(){abre('pede','Senha de administrador');const f=el('form','',painel,'linhaAdm'),i=el('input','',f);i.type='password';i.autocomplete='off';i.setAttribute('aria-label','Senha de administrador');const b=el('button','Entrar',f,'forte');f.onsubmit=e=>{e.preventDefault();manda({t:'souAdmin',senha:i.value});fecha()};botao('Voltar',painelAjuda);i.focus()}
function painelAdmin(){abre('admin','🛠️ Administração');el('b','Começar evento',painel);const e=el('div','',painel,'linhaAdm');for(const[k,n]of[['vento','🌬️ Ventania'],['luz','⚡ Falta de luz'],['festa','🎂 Festa'],['visita','🎩 Visita']])botao(n,()=>{manda({t:'adm',a:'evento',e:k});fecha()},e);
  const s=el('div','',painel,'linhaAdm');botao('🧽 Limpar quadro',()=>manda({t:'adm',a:'quadro'}),s);botao('🚪 Abrir porta do chefe',()=>manda({t:'adm',a:'porta'}),s);
  el('b','Pessoas',painel);const o=Object.values(gente).filter(p=>p.id!==eu);if(!o.length)el('p','Só você está na sala.',painel);for(const p of o){const l=el('div','',painel,'linhaAdm');el('span',p.nome,l);const b=botao('Remover por 10 min',()=>{if(!b.dataset.certo){b.dataset.certo=1;b.textContent='Remover mesmo?';return}manda({t:'adm',a:'tira',id:p.id});l.remove()},l)}
  botao('Fechar',fecha)}
$('bMapa').onclick=()=>aberto==='mapa'?fecha():painelMapa();$('bLoja').onclick=()=>aberto==='loja'?fecha():painelLoja();$('bAjuda').onclick=()=>aberto==='ajuda'?fecha():painelAjuda();
requestAnimationFrame(quadro);
