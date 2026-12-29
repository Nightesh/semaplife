const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto'),{WebSocketServer}=require('ws');
const M=require('./mapa.js');
const PORT=process.env.PORT||3000, SENHA=process.env.SENHA||'', MAX=Number(process.env.MAX)||12;
const ADMIN=process.env.ADMIN||'';
// assina a conta guardada no navegador. Nunca usa a senha da sala, que todo mundo conhece
const SEGREDO=process.env.SEGREDO||(ADMIN?'adm:'+ADMIN:crypto.randomBytes(24).toString('hex'));
if(!process.env.SEGREDO&&!ADMIN&&!process.env.DATABASE_URL)console.warn('Aviso: sem SEGREDO, ADMIN ou DATABASE_URL os pontos se perdem quando o servidor reinicia.');

// ---------- arquivos da página ----------
const arqs={};
for(const[url,arq,tipo]of[['/','index.html','text/html'],['/estilo.css','estilo.css','text/css'],...['mapa','jogo','extras','cenario','missoes'].map(n=>[`/${n}.js`,n+'.js','text/javascript'])]){
  const corpo=fs.readFileSync(path.join(__dirname,arq));arqs[url]={corpo,gz:zlib.gzipSync(corpo),tipo}}
const srv=http.createServer((q,r)=>{const a=arqs[q.url.split('?')[0]];if(!a){r.writeHead(404);return r.end()}
  const gz=/gzip/.test(q.headers['accept-encoding']||''),h={'Content-Type':a.tipo+'; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff',Vary:'Accept-Encoding'};
  if(gz)h['Content-Encoding']='gzip';r.writeHead(200,h);r.end(gz?a.gz:a.corpo)});
const wss=new WebSocketServer({server:srv,maxPayload:2048});

// ---------- ajudantes ----------
const txt=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n):'';
const hex=(v,d)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:d;
const sorte=l=>l[Math.random()*l.length|0];
const LOJA=M.loja;
function visual(m,c){const v={},nivel=M.nivel(c.pontos);
  for(const k in M.cores)v[k]=hex(m[k],M.cores[k]);
  for(const k in M.opcoes)v[k]=M.opcoes[k].includes(m[k])&&nivel>=(M.trava[k]?.[m[k]]||1)&&(!Object.hasOwn(LOJA,m[k])||c.itens.includes(m[k]))?m[k]:M.opcoes[k][0];
  return v}
const gente=new Map();let prox=1;
const manda=(ws,m)=>{if(ws.readyState===1)ws.send(JSON.stringify(m))};
const todos=m=>{const s=JSON.stringify(m);for(const ws of gente.keys())if(ws.readyState===1)ws.send(s)};
const pub=p=>({id:p.id,nome:p.nome,...p.v,x:p.x,y:p.y,status:p.status,mesa:p.mesa,copo:p.copo,carrega:p.carrega,moto:p.moto,pontos:p.conta.pontos});
// onde a pessoa está agora, contando o tempo de caminhada
function onde(p){const[x,y]=p.rota[Math.min(p.rota.length-1,Math.floor((Date.now()-p.saiu)/1000*p.vel))];return{x,y}}
const perto2=(p,x,y,d=3)=>{const o=onde(p);return Math.hypot(o.x-x,o.y-y)<=d};

// ---------- senha: 10 erros bloqueiam o endereço por 5 minutos ----------
const erros=new Map();
const bloqueado=ip=>{const e=erros.get(ip);if(e&&Date.now()>e.ate){erros.delete(ip);return false}return !!e&&e.n>=10};
const errou=ip=>{const e=erros.get(ip)||{n:0};e.n++;e.ate=Date.now()+300000;erros.set(ip,e)};
const hash=s=>crypto.createHash('sha256').update(s).digest();
const senhaCerta=s=>!SENHA||(typeof s==='string'&&crypto.timingSafeEqual(hash(s),hash(SENHA)));

// ---------- contas: nome + PIN. Ficam no banco (DATABASE_URL) ou, sem banco, no navegador com assinatura ----------
const contas=new Map(),sujas=new Set();let banco=null,pronto=!process.env.DATABASE_URL;
const chaveNome=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const cifra=(pin,sal=crypto.randomBytes(8).toString('hex'))=>sal+':'+crypto.scryptSync(pin,sal,24).toString('hex');
const pinCerto=(pin,g)=>{const a=Buffer.from(cifra(pin,g.split(':')[0])),b=Buffer.from(g);return a.length===b.length&&crypto.timingSafeEqual(a,b)};
const assina=t=>crypto.createHmac('sha256',SEGREDO).update(t).digest('hex').slice(0,40);
const fichaDe=c=>{const t=Buffer.from(JSON.stringify(c)).toString('base64url');return t+'.'+assina(t)};
function leFicha(f){if(typeof f!=='string')return null;const[t,a]=f.split('.');if(!a||a!==assina(t))return null;try{const c=JSON.parse(Buffer.from(t,'base64url'));return c.k&&c.pin?c:null}catch{return null}}
async function abreBanco(){try{const{Pool}=require('pg');banco??=new Pool({connectionString:process.env.DATABASE_URL,max:3});banco.on('error',()=>{});
    await banco.query('CREATE TABLE IF NOT EXISTS semap_contas(k text PRIMARY KEY, dados jsonb NOT NULL)');
    for(const l of(await banco.query('SELECT dados FROM semap_contas')).rows)contas.set(l.dados.k,l.dados);
    pronto=true;console.log('Banco conectado:',contas.size,'contas')}
  catch(e){console.error('Banco indisponível, tentando de novo:',e.message);setTimeout(abreBanco,5000)}}
if(!pronto)abreBanco();
async function grava(){if(!banco||!pronto)return;for(const c of[...sujas]){sujas.delete(c);try{await banco.query('INSERT INTO semap_contas VALUES($1,$2) ON CONFLICT(k) DO UPDATE SET dados=$2',[c.k,JSON.stringify(c)])}catch(e){sujas.add(c);console.error('Não gravou:',e.message);return}}}
setInterval(grava,3000);
for(const s of['SIGTERM','SIGINT'])process.on(s,async()=>{await grava();process.exit(0)});
const semana=()=>Math.floor((Date.now()/864e5-4/24+3)/7); // vira na segunda-feira, horário de Manaus
const daSemana=c=>c.sem?.n===semana()?c.sem.p:0;
function enviaConta(p){const c=p.conta;sujas.add(c);manda(p.ws,{t:'conta',pontos:c.pontos,saldo:c.pontos-c.gasto,itens:c.itens,ficha:fichaDe(c)})}
const lista10=f=>[...contas.values()].map(c=>({nome:c.nome,pontos:c.pontos,v:f(c)})).filter(c=>c.v).sort((a,b)=>b.v-a.v).slice(0,10);
function ganha(p,n,motivo){if(!n)return;const c=p.conta;c.sem={n:semana(),p:daSemana(c)+n};c.pontos+=n;
  todos({t:'pontos',id:p.id,pontos:c.pontos,ganho:n,motivo});enviaConta(p)}

// ---------- conexões ----------
wss.on('connection',(ws,req)=>{
  const ip=req.headers['cf-connecting-ip']||(req.headers['x-forwarded-for']||'').split(',')[0].trim()||req.socket.remoteAddress;
  ws.vivo=true;let fichas=150,ult=Date.now();
  ws.on('pong',()=>ws.vivo=true);ws.on('error',()=>{});
  setTimeout(()=>{if(!gente.has(ws))ws.close()},15000);
  ws.on('message',raw=>{
    const a=Date.now();fichas=Math.min(150,fichas+(a-ult)*.08);ult=a;if(fichas<1)return;fichas--; // freio contra enxurrada
    let m;try{m=JSON.parse(raw)}catch{return}
    if(!m||typeof m!=='object')return;
    try{const p=gente.get(ws);if(p)trata(ws,p,m);else if(m.t==='entrar')entra(ws,m,ip)}catch(e){console.error('mensagem ignorada:',e.message)}
  });
  ws.on('close',()=>sai(ws));
});
const banidos=new Map();
function entra(ws,m,ip){
  const recusa=erro=>{manda(ws,{t:'erro',erro});ws.close()};
  if(!pronto)return recusa('O jogo está abrindo o banco de dados. Tente em alguns segundos.');
  if(bloqueado(ip))return recusa('Muitas tentativas. Espere 5 minutos.');
  if(!senhaCerta(m.senha)){errou(ip);return recusa('Senha da sala errada')}
  const nome=txt(m.nome,14),k=chaveNome(nome),pin=txt(m.pin,8);
  if(k.length<2)return recusa('Escreva um nome com pelo menos 2 letras');
  if(!/^\d{4,8}$/.test(pin))return recusa('O PIN precisa ter de 4 a 8 números');
  if(banidos.get(k)>Date.now()||banidos.get(ip)>Date.now())return recusa('Você foi removido da sala. Tente mais tarde.');
  if(bloqueado('pin:'+k))return recusa('Muitas tentativas com esse nome. Espere 5 minutos.');
  // sem banco, a conta volta pela ficha assinada; a mais antiga é a dona do nome
  const f=leFicha(m.ficha);let c=contas.get(k);if(f&&f.k===k&&(!c||f.criada<c.criada||(f.criada===c.criada&&f.pontos>c.pontos))&&!banco)c=f;
  if(c){if(!pinCerto(pin,c.pin)){errou('pin:'+k);errou(ip);return recusa('Esse nome já tem dono e o PIN não confere')}}
  else c={k,nome,pin:cifra(pin),pontos:0,gasto:0,itens:[],sem:null,criada:Date.now()};
  for(const[w,o]of gente)if(o.conta.k===k){manda(w,{t:'erro',erro:'Sua conta entrou em outra aba ou aparelho.'});sai(w);w.close()}
  if(gente.size>=MAX)return recusa('Sala cheia');
  contas.set(k,c);
  const n=prox++,x=22+n%3,y=11-n%7;
  const p={id:n,ws,ip,conta:c,nome:c.nome,v:visual(m,c),x,y,rota:[[x,y]],saiu:0,vel:5,status:'',copo:false,moto:false,carrega:''};
  p.mesa=mesa(m.mesa,p);gente.set(ws,p);
  const{vento,ev,...resto}=mundo;
  manda(ws,{t:'oi',id:p.id,gente:[...gente.values()].map(pub),cao,bola,travada,temAdmin:!!ADMIN,banco:!!banco,mundo:{...resto,vento:vento&&{papeis:vento.papeis,resta:vento.fim-Date.now()},ev:ev&&pubEv(ev)}});
  enviaConta(p);todos({t:'chegou',p:pub(p)})}
function sai(ws){const p=gente.get(ws);if(!p)return;gente.delete(ws);clearTimeout(p.fimCafe);
  if(mundo.tv.j.includes(p.id)){zeraTv();mundo.tv.j=mundo.tv.j.map(i=>i===p.id?0:i);todos({t:'tv',tv:mundo.tv})}
  todos({t:'saiu',id:p.id})}
// derruba conexões mortas para não sobrar "fantasma" ocupando vaga
setInterval(()=>{for(const ws of wss.clients){if(!ws.vivo){ws.terminate();continue}ws.vivo=false;ws.ping()}},25000);

// ---------- estado compartilhado ----------
const mundo={radio:0,porta:false,chuva:false,poca:null,bolo:0,assando:false,tv:{b:Array(9).fill(''),j:[0,0],vez:0},quadro:[],vento:null,ev:null};let quadroAntes=[];
const DECO=['planta','foto','caneca','boneco',...Object.keys(LOJA).filter(k=>LOJA[k][0]==='deco')];
const zeraTv=()=>{mundo.tv.b=Array(9).fill('');mundo.tv.vez=0};
function mesa(v,p){if(!v||typeof v!=='object')return null;const {x,y}=v;
  if(!M.objs.some(o=>o.t==='mesa'&&o.x===x&&o.y===y&&o.x>=18&&o.y<17))return null;
  if([...gente.values()].some(o=>o!==p&&o.mesa&&o.mesa.x===x&&o.mesa.y===y))return null;
  return{x,y,deco:Array.isArray(v.deco)?DECO.filter(d=>v.deco.includes(d)&&(!LOJA[d]||p.conta.itens.includes(d))):[]}}
function ganhou(b){return[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(([a,c,d])=>b[a]&&b[a]===b[c]&&b[a]===b[d])}

// ---------- missões: escolher, pegar o item certo e entregar ----------
const LUGAR={arquivo:[6,17,'no arquivo'],chefe:[26,20,'na sala do chefe'],recepcao:[19,21,'na recepção'],impressora:[22,15,'na impressora do salão'],cafe:[2,7,'na cafeteira'],armario:[4,10,'no armário da cozinha'],
  camara:[-5,23,'na Câmara'],correios:[-41,11,'nos Correios'],igreja:[-18,42,'na Igreja de São João Batista'],feira:[39,1,'na feira'],praca:[-25,3,'na Praça de Alimentação']};
const MISSOES=[['Processo urgente','doc','arquivo','chefe'],['Processo para despacho','doc','arquivo','recepcao'],['Cópias para a recepção','doc','impressora','recepcao'],['Café do chefe','cafe','cafe','chefe'],['Contrato para assinar','doc','impressora','chefe'],['Material de limpeza','caixa','armario','recepcao'],['Arquivar portaria','doc','impressora','arquivo'],
  ['Ofício para a Câmara','doc','recepcao','camara'],['Resposta da Câmara','doc','camara','chefe'],['Malote dos Correios','doc','correios','arquivo'],['Carta registrada','doc','recepcao','correios'],['Convite para a paróquia','doc','impressora','igreja'],['Lanche da reunião','lanche','praca','chefe'],['Lanche da feira','lanche','feira','armario'],
  ['Mudança de arquivo','caixa','arquivo','camara',1],['Doação para a igreja','caixa','recepcao','igreja',1],['Cesta da feira','caixa','feira','recepcao',1]];
const mistura=l=>l.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
function pedido(tipo){
  if(tipo==='cafe'){const l=mistura(['Café sem açúcar','Café com açúcar','Café com leite','Café descafeinado']);return l.slice(0,3)}
  if(tipo==='lanche'){return mistura(['3 tapiocas e 2 sucos','2 tapiocas e 3 sucos','3 tapiocas e 3 sucos','2 pastéis e 3 sucos']).slice(0,3)}
  if(tipo==='caixa'){const c=mistura(['azul','verde','amarela','branca']);return c.slice(0,3).map(x=>'Caixa '+x)}
  const a=100+Math.random()*899|0,s=String(a),t=mistura(['Férias','Portaria','Contrato','Licença']);let b=s[0]+s[2]+s[1];if(b===s)b=String(a+1);
  return[`${t[0]} nº ${s}/2026`,`${t[0]} nº ${b}/2026`,`${t[1]} nº ${s}/2026`]}
const tamanho=(a,b)=>M.caminho(a,b,true)?.length||30; // conta a porta do chefe como aberta
function ofertas(p){const o=onde(p),l=mistura(MISSOES.filter(m=>!m[4]&&m[0]!==p.ultMissao)),d=m=>tamanho(LUGAR[m[2]],LUGAR[m[3]]);
  const perto=l.find(m=>d(m)<32),longe=l.find(m=>d(m)>=32),dupla=gente.size>1?mistura(MISSOES.filter(m=>m[4]))[0]:l.find(m=>m!==perto&&m!==longe);
  p.ofertas=[perto,longe,dupla].filter(Boolean).map(m=>{const tam=tamanho([o.x,o.y],LUGAR[m[2]])+d(m);return{m,tam,pts:Math.round(8+d(m)/4)+(m[4]?10:0)}});
  manda(p.ws,{t:'ofertas',l:p.ofertas.map(({m,pts})=>({titulo:m[0],de:LUGAR[m[2]][2],para:LUGAR[m[3]][2],pts,dupla:!!m[4]}))})}
function comeca(p,i){const q=p.ofertas?.[i];if(!q)return;const[titulo,tipo,a,b,dupla]=q.m,op=pedido(tipo),A=LUGAR[a],B=LUGAR[b],seg=Math.round(q.tam/5+16+(dupla?20:0));p.ofertas=null;p.ultMissao=titulo;
  p.missao={titulo,pts:q.pts,dupla:!!dupla,certo:op[0],op,item:tipo==='cafe'?'cafe':'pasta',i:0,fora:!M.dentro(A[0],A[1])||!M.dentro(B[0],B[1]),passos:[{x:A[0],y:A[1],txt:`Pegue "${op[0]}" ${A[2]}`},{x:B[0],y:B[1],txt:`Entregue "${op[0]}" ${B[2]}`}],fim:Date.now()+seg*1000,seg};
  p.carrega='';enviaMissao(p)}
const enviaMissao=p=>{const m=p.missao;manda(p.ws,{t:'missao',m:m&&{titulo:m.titulo,passo:m.passos[m.i],i:m.i,resta:m.fim-Date.now(),seg:m.seg,pts:m.pts,dupla:m.dupla}});todos({t:'carrega',id:p.id,c:p.carrega})};
const ajudante=p=>{const o=onde(p);return[...gente.values()].find(q=>q!==p&&(!p.missao.parceiro||q===p.missao.parceiro)&&perto2(q,o.x,o.y,3))};
function passoMissao(p){const q=p.missao,s=q.passos[q.i],agora=Date.now();if(!perto2(p,s.x,s.y,1.5))return;
  if(q.dupla&&!ajudante(p)){if(agora-(q.avisou||0)>4000){q.avisou=agora;manda(p.ws,{t:'nota',txt:q.parceiro?`Espere ${q.parceiro.nome} chegar perto`:'Carga pesada: chame um colega para perto de você'})}return}
  if(q.i===0){if(!q.pergunta){q.pergunta=mistura(q.op);manda(p.ws,{t:'escolha',certo:q.certo,op:q.pergunta})}return}
  const rapido=agora<q.fim,chuva=mundo.chuva&&q.fora&&p.v.mao==='guarda-chuva',pts=Math.round(q.pts*(rapido?1:.6))+(chuva?5:0),par=q.parceiro;
  p.missao=null;p.carrega='';enviaMissao(p);manda(p.ws,{t:'missaoOk',titulo:q.titulo,rapido,pts,chuva});ganha(p,pts,'cumpriu uma missão');
  if(par&&gente.has(par.ws)){manda(par.ws,{t:'missaoOk',titulo:q.titulo+' (com '+p.nome+')',rapido,pts});ganha(par,pts,'ajudou numa missão')}}
function pega(p,i){const q=p.missao;if(!q||q.i||!q.pergunta)return;const s=q.passos[0];if(!perto2(p,s.x,s.y,2.5)){q.pergunta=null;return}
  if(q.pergunta[i]!==q.certo){q.fim-=6000;q.pergunta=null;manda(p.ws,{t:'nota',txt:'Item errado! Você perdeu 6 segundos',ruim:true});return enviaMissao(p)}
  q.i=1;p.carrega=q.item;if(q.dupla)q.parceiro=ajudante(p);enviaMissao(p)}

// ---------- minijogo: conferir processos ----------
const NOMES=['Ana Lima','Bruno Reis','Carla Dias','Davi Moura','Elisa Nunes','Fábio Rocha','Gabi Torres','Hugo Prado','Iara Melo','João Pires'],TIPOS=['Férias','Licença-prêmio','Diárias','Afastamento','Viagem a serviço'];
const n2=n=>String(n).padStart(2,'0');
// fase 1: quatro regras; 2: diárias até 10 dias; 3: licença-prêmio só para efetivo; 4: não pode virar o ano
const faseDe=p=>Math.min(4,1+(M.nivel(p.conta.pontos)/2|0));
function carta(fase){const mes=1+(Math.random()*12|0),c={tipo:sorte(TIPOS),nome:sorte(NOMES),vinculo:sorte(['Efetivo','Comissionado','Temporário']),mat:String(100000+Math.random()*899999|0),dias:1+(Math.random()*30|0),assin:true};
  let dia=1+(Math.random()*28|0);if(mes===12)dia=1;c.data=n2(dia)+'/'+n2(mes);
  if(c.tipo==='Diárias')c.dias=1+(Math.random()*10|0);if(c.tipo==='Licença-prêmio')c.vinculo='Efetivo';
  let ruim='';const erros=[()=>{c.assin=false;ruim='faltava a assinatura'},()=>{c.mat=c.mat.slice(0,5);ruim='a matrícula não tinha 6 números'},()=>{c.dias=31+(Math.random()*30|0);ruim='passava de 30 dias'},()=>{c.data=sorte(['30/02','31/02','31/04','31/06','31/09','31/11']);ruim='essa data não existe'},
    ()=>{c.tipo='Diárias';c.dias=11+(Math.random()*15|0);ruim='diárias só até 10 dias'},()=>{c.tipo='Licença-prêmio';c.vinculo=sorte(['Comissionado','Temporário']);ruim='licença-prêmio é só para efetivo'},()=>{c.tipo='Férias';c.data=20+(Math.random()*9|0)+'/12';c.dias=15+(Math.random()*15|0);ruim='passava de 31 de dezembro'}];
  if(Math.random()<.5)erros[Math.random()*(3+fase)|0]();
  return{c,ruim}}
const naMesa=p=>{const o=onde(p);return M.objs.some(m=>m.t==='mesa'&&m.x>=18&&m.y<17&&o.x===m.x&&o.y===m.y+1)};
function fimTurno(p){const u=p.turno;if(!u)return;p.turno=null;p.descanso=Date.now()+60000;const pts=Math.max(0,Math.min(60,u.certo*2-u.erro*3+u.bonus));manda(p.ws,{t:'turnoFim',certo:u.certo,erro:u.erro,bonus:u.bonus,pts});ganha(p,pts,'conferiu processos')}

// ---------- evento: ventania de papéis ----------
const chaoSalao=[];for(let x=17;x<29;x++)for(let y=2;y<18;y++)if(M.livre(x,y)&&M.caminho([23,9],[x,y]))chaoSalao.push([x,y]);
let proxEvento=Date.now()+100000;
function ventania(){const l=[...chaoSalao].sort(()=>Math.random()-.5).slice(0,12+gente.size*2);
  mundo.vento={papeis:l.map(([x,y],i)=>({i,x,y})),fim:Date.now()+40000,conta:new Map()};todos({t:'vento',papeis:mundo.vento.papeis,resta:40000})}
function fimVento(){const v=mundo.vento;mundo.vento=null;agenda();const[p,n]=[...v.conta].filter(([p])=>gente.has(p.ws)).sort((a,b)=>b[1]-a[1])[0]||[];todos({t:'ventoFim',id:p?.id||0,n:n||0,sobrou:v.papeis.length});if(p)ganha(p,10,'venceu a ventania')}

// ---------- outros eventos do setor ----------
const agenda=()=>proxEvento=Date.now()+180000+Math.random()*120000;
const pubEv=({fim,...e})=>({...e,resta:fim-Date.now()});
function evento(tipo){if(mundo.vento||mundo.ev||!gente.size)return;
  if(tipo==='vento')return ventania();
  mundo.ev={tipo,fim:Date.now()+(tipo==='luz'?60000:45000),nome:tipo==='festa'?sorte([...gente.values()]).nome:''};todos({t:'evento',ev:pubEv(mundo.ev)})}
function fimEvento(heroi){const e=mundo.ev;if(!e)return;mundo.ev=null;agenda();const l=[...gente.values()];let bons=[];
  if(e.tipo==='luz'){if(heroi){bons=l;l.forEach(p=>ganha(p,p===heroi?12:4,'luz de volta'))}}
  if(e.tipo==='festa'){bons=l.filter(p=>{const o=onde(p);return o.x>=1&&o.x<13&&o.y>=5&&o.y<12});bons.forEach(p=>ganha(p,8,'foi à festa'))}
  if(e.tipo==='visita'){bons=l.filter(naMesa);bons.forEach(p=>ganha(p,10,'estava na mesa'))}
  todos({t:'eventoFim',tipo:e.tipo,nome:heroi?.nome||e.nome,n:bons.length})}

// ---------- bola na quadra ----------
let bola={x:-25,y:20};
function chuta(p,dx,dy){if(!perto2(p,bola.x,bola.y,2.2)||Date.now()-(p.chute||0)<350)return;p.chute=Date.now();
  const n=Math.hypot(dx,dy)||1,f=4+Math.random()*2;let x=Math.round(bola.x+dx/n*f),y=Math.round(bola.y+dy/n*f);
  const gol=x>=-27&&x<=-24&&(y<=12||y>=27);x=Math.max(-29,Math.min(-22,x));y=Math.max(13,Math.min(26,y));
  bola={x,y};todos({t:'bola',x,y:gol?(y<20?12:27):y,gol,id:p.id});
  if(gol){bola={x:-25,y:20};setTimeout(()=>todos({t:'bola',...bola,volta:true}),1800);if(Date.now()-(p.gol||0)>20000){p.gol=Date.now();ganha(p,2,'fez um gol')}}}

// ---------- mensagens de quem está na sala ----------
const EMOS=['👋','😂','❤️','☕','👍','💃','🎉','😴'];
// o café dura 90 segundos e deixa a pessoa um pouco mais rápida
function tomaCafe(p){p.copo=true;clearTimeout(p.fimCafe);p.fimCafe=setTimeout(()=>{if(p.copo&&gente.has(p.ws)){p.copo=false;todos({t:'semcopo',id:p.id})}},90000)}
function trata(ws,p,m){
  const agora=Date.now(),tv=mundo.tv,pessoas=[...gente.values()];
  if(m.t==='ir'&&Number.isInteger(m.x)&&Number.isInteger(m.y)){
    const o=onde(p),cheio=M.assento(m.x,m.y)&&pessoas.some(q=>q!==p&&q.x===m.x&&q.y===m.y),r=!cheio&&M.caminho([o.x,o.y],[m.x,m.y]);
    if(!r)return manda(ws,{t:'nao',motivo:cheio?'Esse lugar está ocupado':mundo.porta?'Não dá para chegar aí. A porta do chefe está fechada?':'Não dá para chegar aí'});
    if(p.moto&&[...r].some(q=>M.dentro(...q))){p.moto=false;todos({t:'moto',id:p.id,v:false})}
    p.rota=[[o.x,o.y],...r];p.saiu=agora;p.vel=p.moto?10:p.copo?6:5;p.x=m.x;p.y=m.y;todos({t:'ir',id:p.id,x:p.x,y:p.y,v:p.vel});
    if(p.turno&&(m.x!==o.x||m.y!==o.y))fimTurno(p);
    if(p.missao&&p.carrega&&mundo.poca&&r.some(q=>q[0]===mundo.poca.x&&q[1]===mundo.poca.y)){p.missao.fim-=5000;manda(ws,{t:'nota',txt:'Escorregou na poça: menos 5 segundos',ruim:true});enviaMissao(p)}}
  if(m.t==='moto'){if(p.moto)p.moto=false;else if(perto2(p,25,26,3))p.moto=true;else return;todos({t:'moto',id:p.id,v:p.moto})}
  if(m.t==='chuta'&&Number.isFinite(m.dx)&&Number.isFinite(m.dy))chuta(p,m.dx,m.dy);
  if(m.t==='emo'&&EMOS.includes(m.e))todos({t:'emo',id:p.id,e:m.e});
  if(m.t==='acao'&&['toca','bolinha','cafe'].includes(m.a)){
    const o=pessoas.find(o=>o.id===m.alvo&&o!==p);
    if(o&&agora-(p.ultima||0)>1000&&(m.a!=='cafe'||p.copo)){const q=onde(o);
      if(m.a!=='toca'||perto2(p,q.x,q.y,2.5)){p.ultima=agora;if(m.a==='cafe'){p.copo=false;tomaCafe(o)}todos({t:'acao',id:p.id,alvo:o.id,a:m.a})}}}
  if(m.t==='cafe'&&perto2(p,1,7,2)){tomaCafe(p);todos({t:'copo',id:p.id})}
  if(m.t==='visual'){p.v=visual(m,p.conta);todos({t:'visual',id:p.id,v:p.v})}
  if(m.t==='carinho'&&perto2(p,cao.x,cao.y,4)){segue=p;segueAte=agora+30000;todos({t:'carinho',id:p.id})}
  if(m.t==='tapa'&&travada&&perto2(p,23,15,2)&&agora-(p.tapa||0)>600){p.tapa=agora;travada--;if(!travada)proxima=agora+sorteio();todos({t:'impressora',travada,id:p.id});if(!travada)ganha(p,5,'consertou a impressora')}
  if(m.t==='digitando')todos({t:'digitando',id:p.id});
  if(m.t==='fala'){const texto=txt(m.texto,80);if(texto&&agora-(p.falou||0)>350){p.falou=agora;todos({t:'fala',id:p.id,texto})}}
  if(m.t==='status'){p.status=['','Ocupado','Almoçando','Volto já'].includes(m.s)?m.s:'';todos({t:'status',id:p.id,s:p.status})}
  if(m.t==='mesa'){p.mesa=mesa(m.mesa,p);todos({t:'mesa',id:p.id,mesa:p.mesa})}
  if(m.t==='cochicho'){const texto=txt(m.texto,80),o=pessoas.find(o=>o.id===m.alvo&&o!==p);if(o&&texto){const msg={t:'cochicho',id:p.id,alvo:o.id,texto};manda(o.ws,msg);manda(ws,msg)}}
  if(m.t==='radio'&&[0,1,2,3].includes(m.n)){mundo.radio=m.n;todos({t:'radio',n:m.n,id:p.id})}
  if(m.t==='porta'&&perto2(p,23,21,5)){const ocupado=pessoas.some(o=>{const q=onde(o);return q.x===23&&q.y===21})||(cao.x===23&&cao.y===21);
    if(mundo.porta||!ocupado){mundo.porta=!mundo.porta;M.porta(mundo.porta);todos({t:'porta',f:mundo.porta,id:p.id})}}
  if(m.t==='lanche'&&perto2(p,2,11))todos({t:'emo',id:p.id,e:sorte(['🥪','🍌','🧃','🍪'])});
  if(m.t==='bolo'&&perto2(p,1,10)&&!mundo.assando&&!mundo.bolo){mundo.assando=true;todos({t:'bolo',assando:true,bolo:0,id:p.id});ganha(p,3,'fez um bolo');
    setTimeout(()=>{mundo.assando=false;mundo.bolo=8;todos({t:'bolo',assando:false,bolo:8})},15000)}
  if(m.t==='fatia'&&mundo.bolo&&perto2(p,6,8,4)){mundo.bolo--;todos({t:'bolo',assando:false,bolo:mundo.bolo,comeu:p.id})}
  if(m.t==='secar'&&mundo.poca&&perto2(p,mundo.poca.x,mundo.poca.y,2)){mundo.poca=null;todos({t:'poca',poca:null,id:p.id});ganha(p,5,'secou a poça')}
  if(m.t==='tvEntrar'&&!tv.j.includes(p.id)){const i=tv.j.indexOf(0);if(i>=0){tv.j[i]=p.id;todos({t:'tv',tv})}}
  if(m.t==='tvJogar'&&tv.j[tv.vez]===p.id&&tv.j[0]&&tv.j[1]&&Number.isInteger(m.i)&&tv.b[m.i]===''&&!ganhou(tv.b)){tv.b[m.i]='XO'[tv.vez];if(!ganhou(tv.b))tv.vez=1-tv.vez;todos({t:'tv',tv})}
  if(m.t==='tvZerar'&&tv.j.includes(p.id)&&(ganhou(tv.b)||tv.b.every(Boolean))){zeraTv();todos({t:'tv',tv})}
  if(m.t==='tvSair'&&tv.j.includes(p.id)){tv.j=tv.j.map(i=>i===p.id?0:i);zeraTv();todos({t:'tv',tv})}
  if(m.t==='risco'&&Array.isArray(m.r)&&m.r.length===4&&m.r.every(n=>Number.isInteger(n)&&n>=0&&n<=400)){const r=[...m.r,hex(m.cor,'#222222')];mundo.quadro.push(r);if(mundo.quadro.length>1500)mundo.quadro.shift();todos({t:'risco',r})}
  if(m.t==='apagar'&&mundo.quadro.length){quadroAntes=mundo.quadro;mundo.quadro=[];todos({t:'apagar',id:p.id})}
  if(m.t==='desfaz'&&quadroAntes.length&&!mundo.quadro.length){mundo.quadro=quadroAntes;quadroAntes=[];todos({t:'quadro',q:mundo.quadro,id:p.id})}
  if(m.t==='ranking')manda(ws,{t:'ranking',semana:lista10(daSemana),geral:lista10(c=>c.pontos)});
  if(m.t==='missao'&&!p.missao)ofertas(p);
  if(m.t==='aceita'&&!p.missao)comeca(p,m.i);
  if(m.t==='desiste'&&p.missao){p.missao=null;p.carrega='';enviaMissao(p)}
  if(m.t==='passo'&&p.missao)passoMissao(p);
  if(m.t==='pega')pega(p,m.i);
  if(m.t==='pegaNao'&&p.missao)p.missao.pergunta=null;
  if(m.t==='compra'&&typeof m.k==='string'&&Object.hasOwn(LOJA,m.k)){const c=p.conta,preco=LOJA[m.k][2];if(!c.itens.includes(m.k)&&c.pontos-c.gasto>=preco){c.gasto+=preco;c.itens.push(m.k);enviaConta(p);manda(ws,{t:'comprou',k:m.k})}}
  if(m.t==='disjuntor'&&mundo.ev?.tipo==='luz'&&perto2(p,14,10,2))fimEvento(p);
  if(m.t==='regras')manda(ws,{t:'regras',fase:faseDe(p),espera:Math.max(0,(p.descanso||0)-agora)});
  if(m.t==='turno'&&!p.turno){if(!naMesa(p))return manda(ws,{t:'nota',txt:'Sente em uma mesa do salão para trabalhar'});if(agora<(p.descanso||0))return manda(ws,{t:'nota',txt:'Descanse um pouco antes da próxima rodada'});
    const fase=faseDe(p);p.turno={certo:0,erro:0,seq:0,bonus:0,fase,ult:agora,fim:agora+45000,...carta(fase)};const u=p.turno;setTimeout(()=>{if(p.turno===u)fimTurno(p)},45300);manda(ws,{t:'carta',c:u.c,resta:45000,certo:0,erro:0,seq:0})}
  if(m.t==='turnoSair')fimTurno(p);
  if(m.t==='decide'&&p.turno&&agora<p.turno.fim&&agora-p.turno.ult>600){const u=p.turno,ok=!!m.ok===!u.ruim;u.ult=agora;let bonus=0;if(ok){u.certo++;if(++u.seq%5===0)u.bonus+=bonus=3}else{u.erro++;u.seq=0}
    const era=u.ruim||'estava tudo certo';Object.assign(u,carta(u.fase));manda(ws,{t:'carta',c:u.c,resta:u.fim-agora,certo:u.certo,erro:u.erro,seq:u.seq,bonus,ok,era})}
  // administrador
  if(m.t==='souAdmin'&&ADMIN){if(bloqueado('adm:'+p.ip))return manda(ws,{t:'nota',txt:'Muitas tentativas. Espere 5 minutos.'});
    if(typeof m.senha==='string'&&crypto.timingSafeEqual(hash(m.senha),hash(ADMIN))){p.admin=true;manda(ws,{t:'admin'})}else{errou('adm:'+p.ip);manda(ws,{t:'nota',txt:'Senha de administrador errada',ruim:true})}}
  if(m.t==='adm'&&p.admin){
    if(m.a==='evento'&&['vento','luz','festa','visita'].includes(m.e)){if(mundo.ev||mundo.vento)manda(ws,{t:'nota',txt:'Já tem um evento acontecendo'});else evento(m.e)}
    if(m.a==='quadro'){quadroAntes=mundo.quadro;mundo.quadro=[];todos({t:'apagar',id:p.id})}
    if(m.a==='porta'&&mundo.porta){mundo.porta=false;M.porta(false);todos({t:'porta',f:false,id:p.id})}
    if(m.a==='tira'){const o=pessoas.find(o=>o.id===m.id&&o!==p);if(o){banidos.set(o.conta.k,agora+600000);manda(o.ws,{t:'erro',erro:'Você foi removido da sala pelo administrador.'});sai(o.ws);o.ws.close()}}}
  if(m.t==='papel'&&mundo.vento){const v=mundo.vento,i=v.papeis.findIndex(a=>a.i===m.i);if(i<0||!perto2(p,v.papeis[i].x,v.papeis[i].y,1.6))return;
    v.papeis.splice(i,1);v.conta.set(p,(v.conta.get(p)||0)+1);todos({t:'papel',i:m.i,id:p.id});ganha(p,3,'');if(!v.papeis.length)fimVento()}
}

// ---------- chuva, ar-condicionado e ventania ----------
let virar=Date.now()+90000,pinga=Date.now()+60000;
setInterval(()=>{const a=Date.now();if(mundo.vento&&a>mundo.vento.fim)fimVento();if(mundo.ev&&a>mundo.ev.fim)fimEvento();
  if(!gente.size){mundo.ev=null;proxEvento=Math.max(proxEvento,a+60000);return}
  if(a>proxEvento)evento(sorte(['vento','luz','festa','visita']));
  if(a>virar){mundo.chuva=!mundo.chuva;virar=a+(mundo.chuva?60000:150000)+Math.random()*60000;todos({t:'chuva',c:mundo.chuva})}
  if(!mundo.poca&&a>pinga){const[x,y]=sorte([[19,3],[24,3],[23,9],[28,9],[19,16]]);mundo.poca={x,y};pinga=a+120000;todos({t:'poca',poca:mundo.poca})}
},1000);

// ---------- cachorro e impressora ----------
let cao={x:22,y:12},segue=null,segueAte=0,travada=0;
const sorteio=()=>60000+Math.random()*120000;let proxima=Date.now()+45000;
function perto(de,n){const v=new Set([de.x+','+de.y]),r=[];let borda=[[de.x,de.y]];
  for(let i=0;i<n;i++){const nova=[];for(const[x,y]of borda)for(const[a,b]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(M.livre(a,b)&&!v.has(a+','+b)){v.add(a+','+b);nova.push([a,b]);r.push({x:a,y:b})}borda=nova}
  return r}
let passo=0;
setInterval(()=>{
  if(!gente.size){proxima=Math.max(proxima,Date.now()+30000);return}
  if(!travada&&Date.now()>proxima){travada=3;todos({t:'impressora',travada})}
  let alvo;
  if(segue&&Date.now()<segueAte&&gente.has(segue.ws)){if(Math.hypot(cao.x-segue.x,cao.y-segue.y)<=1.5)return;alvo=perto(segue,1)[0];if(alvo&&!M.caminho([cao.x,cao.y],[alvo.x,alvo.y]))return}
  else{if(++passo%3)return;if(Math.random()<.25)return todos({t:'soneca'});alvo=sorte(perto(cao,7).filter(q=>Math.hypot(q.x-15,q.y-18)<26||Math.hypot(cao.x-15,cao.y-18)>=26))}
  if(alvo){cao=alvo;todos({t:'cao',...cao})}
},1500);
srv.listen(PORT,()=>console.log('SEMAP Hotel em http://localhost:'+PORT));
