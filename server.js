const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto'),{WebSocketServer}=require('ws');
const M=require('./mapa.js');
const PORT=process.env.PORT||3000, SENHA=process.env.SENHA||'', MAX=Number(process.env.MAX)||12;
// assina a pontuação guardada no navegador, para ninguém inventar pontos
const SEGREDO=process.env.SEGREDO||SENHA||'semap';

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
function visual(m,nivel){const v={};
  for(const k in M.cores)v[k]=hex(m[k],M.cores[k]);
  for(const k in M.opcoes)v[k]=M.opcoes[k].includes(m[k])&&nivel>=(M.trava[k]?.[m[k]]||1)?m[k]:M.opcoes[k][0];
  return v}
const gente=new Map();let prox=1;
const manda=(ws,m)=>{if(ws.readyState===1)ws.send(JSON.stringify(m))};
const todos=m=>{const s=JSON.stringify(m);for(const ws of gente.keys())if(ws.readyState===1)ws.send(s)};
const pub=p=>({id:p.id,nome:p.nome,...p.v,x:p.x,y:p.y,status:p.status,mesa:p.mesa,copo:p.copo,carrega:p.carrega,pontos:p.pontos});
// onde a pessoa está agora, contando o tempo de caminhada (5 quadrados por segundo)
function onde(p){const[x,y]=p.rota[Math.min(p.rota.length-1,Math.floor((Date.now()-p.saiu)/200))];return{x,y}}
const perto2=(p,x,y,d=3)=>{const o=onde(p);return Math.hypot(o.x-x,o.y-y)<=d};

// ---------- senha: 10 erros bloqueiam o endereço por 5 minutos ----------
const erros=new Map();
const bloqueado=ip=>{const e=erros.get(ip);if(e&&Date.now()>e.ate){erros.delete(ip);return false}return !!e&&e.n>=10};
const errou=ip=>{const e=erros.get(ip)||{n:0};e.n++;e.ate=Date.now()+300000;erros.set(ip,e)};
const hash=s=>crypto.createHash('sha256').update(s).digest();
const senhaCerta=s=>!SENHA||(typeof s==='string'&&crypto.timingSafeEqual(hash(s),hash(SENHA)));

// ---------- pontos ----------
const assina=(chave,pts)=>crypto.createHmac('sha256',SEGREDO).update(chave+'|'+pts).digest('hex').slice(0,32);
const placar=new Map(); // chave -> {nome,pontos}
function lePontos(chave,ficha){const[pts,ass]=typeof ficha==='string'?ficha.split('.'):[];const n=Number(pts);
  const salvo=Number.isInteger(n)&&n>=0&&ass===assina(chave,n)?n:0;return Math.max(salvo,placar.get(chave)?.pontos||0)}
const ranking=()=>[...placar.values()].sort((a,b)=>b.pontos-a.pontos).slice(0,10).map(({nome,pontos})=>({nome,pontos}));
function ganha(p,n,motivo){if(!n)return;p.pontos+=n;placar.set(p.chave,{nome:p.nome,pontos:p.pontos});
  todos({t:'pontos',id:p.id,pontos:p.pontos,ganho:n,motivo});manda(p.ws,{t:'ficha',ficha:p.pontos+'.'+assina(p.chave,p.pontos)})}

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
function entra(ws,m,ip){
  const recusa=erro=>{manda(ws,{t:'erro',erro});ws.close()};
  if(bloqueado(ip))return recusa('Muitas tentativas. Espere 5 minutos.');
  if(!senhaCerta(m.senha)){errou(ip);return recusa('Senha errada')}
  const chave=/^[a-z0-9]{16,40}$/.test(txt(m.chave,40))?m.chave:crypto.randomBytes(12).toString('hex');
  for(const[w,o]of gente)if(o.chave===chave){manda(w,{t:'erro',erro:'Você entrou por outra aba.'});sai(w);w.close()}
  if(gente.size>=MAX)return recusa('Sala cheia');
  const pontos=lePontos(chave,m.ficha),n=prox++,x=22+n%3,y=11-n%7;
  const p={id:n,ws,chave,nome:txt(m.nome,14)||'Visitante',v:visual(m,M.nivel(pontos)),x,y,rota:[[x,y]],saiu:0,status:'',copo:false,carrega:'',pontos};
  p.mesa=mesa(m.mesa,p);gente.set(ws,p);placar.set(chave,{nome:p.nome,pontos});
  const{vento,...resto}=mundo;
  manda(ws,{t:'oi',id:p.id,gente:[...gente.values()].map(pub),cao,travada,mundo:{...resto,vento:vento&&{papeis:vento.papeis,resta:vento.fim-Date.now()}}});
  todos({t:'chegou',p:pub(p)})}
function sai(ws){const p=gente.get(ws);if(!p)return;gente.delete(ws);
  if(mundo.tv.j.includes(p.id)){zeraTv();mundo.tv.j=mundo.tv.j.map(i=>i===p.id?0:i);todos({t:'tv',tv:mundo.tv})}
  todos({t:'saiu',id:p.id})}
// derruba conexões mortas para não sobrar "fantasma" ocupando vaga
setInterval(()=>{for(const ws of wss.clients){if(!ws.vivo){ws.terminate();continue}ws.vivo=false;ws.ping()}},25000);

// ---------- estado compartilhado ----------
const mundo={radio:0,porta:false,chuva:false,poca:null,bolo:0,assando:false,tv:{b:Array(9).fill(''),j:[0,0],vez:0},quadro:[],vento:null};
const DECO=['planta','foto','caneca','boneco'];
const zeraTv=()=>{mundo.tv.b=Array(9).fill('');mundo.tv.vez=0};
function mesa(v,p){if(!v||typeof v!=='object')return null;const {x,y}=v;
  if(!M.objs.some(o=>o.t==='mesa'&&o.x===x&&o.y===y&&o.x>=18&&o.y<17))return null;
  if([...gente.values()].some(o=>o!==p&&o.mesa&&o.mesa.x===x&&o.mesa.y===y))return null;
  return{x,y,deco:Array.isArray(v.deco)?DECO.filter(d=>v.deco.includes(d)):[]}}
function ganhou(b){return[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(([a,c,d])=>b[a]&&b[a]===b[c]&&b[a]===b[d])}

// ---------- missões: buscar em um lugar e levar a outro ----------
const LUGAR={arquivo:[6,17,'no arquivo'],chefe:[26,20,'na sala do chefe'],recepcao:[19,21,'na recepção'],impressora:[22,15,'na impressora do salão'],cafe:[2,7,'na cafeteira'],rua:[24,26,'com o motoboy, na rua'],armario:[4,10,'no armário da cozinha']};
const MISSOES=[['Processo urgente','o processo','arquivo','chefe','pasta'],['Processo para despacho','o processo','arquivo','recepcao','pasta'],['Cópias para a recepção','as cópias','impressora','recepcao','pasta'],
  ['Café do chefe','o café','cafe','chefe','cafe'],['Malote chegou','o malote','rua','arquivo','pasta'],['Contrato para assinar','o contrato','impressora','chefe','pasta'],['Material de limpeza','o material','armario','recepcao','pasta'],['Arquivar portaria','a portaria','impressora','arquivo','pasta']];
function novaMissao(p){const[titulo,coisa,a,b,item]=sorte(MISSOES.filter(m=>m[0]!==p.missao?.titulo)),A=LUGAR[a],B=LUGAR[b];
  const o=onde(p),tam=(M.caminho([o.x,o.y],[A[0],A[1]])||[]).length+(M.caminho([A[0],A[1]],[B[0],B[1]])||[]).length||40;
  const seg=Math.round(tam/5+12);
  p.missao={titulo,item,i:0,passos:[{x:A[0],y:A[1],txt:`Pegue ${coisa} ${A[2]}`},{x:B[0],y:B[1],txt:`Entregue ${coisa} ${B[2]}`}],fim:Date.now()+seg*1000,seg};
  p.carrega='';enviaMissao(p)}
const enviaMissao=p=>{const m=p.missao;manda(p.ws,{t:'missao',m:m&&{titulo:m.titulo,passo:m.passos[m.i],i:m.i,resta:m.fim-Date.now(),seg:m.seg}});todos({t:'carrega',id:p.id,c:p.carrega})};

// ---------- minijogo: conferir processos ----------
const NOMES=['Ana Lima','Bruno Reis','Carla Dias','Davi Moura','Elisa Nunes','Fábio Rocha','Gabi Torres','Hugo Prado','Iara Melo','João Pires'],TIPOS=['Férias','Licença-prêmio','Diárias','Afastamento','Viagem a serviço'];
const n2=n=>String(n).padStart(2,'0');
function carta(){const c={tipo:sorte(TIPOS),nome:sorte(NOMES),mat:String(100000+Math.random()*899999|0),dias:1+(Math.random()*30|0),data:n2(1+(Math.random()*28|0))+'/'+n2(1+(Math.random()*12|0)),assin:true};
  let ruim='';if(Math.random()<.5)[()=>{c.assin=false;ruim='faltava a assinatura'},()=>{c.mat=c.mat.slice(0,5);ruim='a matrícula não tinha 6 números'},()=>{c.dias=31+(Math.random()*30|0);ruim='passava de 30 dias'},()=>{c.data=sorte(['30/02','31/02','31/04','31/06','31/09','31/11']);ruim='essa data não existe'}][Math.random()*4|0]();
  return{c,ruim}}
function fimTurno(p){const u=p.turno;if(!u)return;p.turno=null;const pts=Math.max(0,Math.min(40,u.certo*2-u.erro));manda(p.ws,{t:'turnoFim',certo:u.certo,erro:u.erro,pts});ganha(p,pts,'conferiu processos')}

// ---------- evento: ventania de papéis ----------
const chaoSalao=[];for(let x=17;x<29;x++)for(let y=2;y<18;y++)if(M.livre(x,y)&&M.caminho([23,9],[x,y]))chaoSalao.push([x,y]);
let proxVento=Date.now()+100000;
function ventania(){const l=[...chaoSalao].sort(()=>Math.random()-.5).slice(0,12+gente.size*2);
  mundo.vento={papeis:l.map(([x,y],i)=>({i,x,y})),fim:Date.now()+40000,conta:new Map()};todos({t:'vento',papeis:mundo.vento.papeis,resta:40000})}
function fimVento(){const v=mundo.vento;mundo.vento=null;proxVento=Date.now()+200000+Math.random()*100000;
  const[p,n]=[...v.conta].filter(([p])=>gente.has(p.ws)).sort((a,b)=>b[1]-a[1])[0]||[];todos({t:'ventoFim',id:p?.id||0,n:n||0,sobrou:v.papeis.length});if(p)ganha(p,10,'venceu a ventania')}

// ---------- mensagens de quem está na sala ----------
const EMOS=['👋','😂','❤️','☕','👍','💃','🎉','😴'];
function trata(ws,p,m){
  const agora=Date.now(),tv=mundo.tv,pessoas=[...gente.values()];
  if(m.t==='ir'&&Number.isInteger(m.x)&&Number.isInteger(m.y)){
    const o=onde(p),cheio=M.assento(m.x,m.y)&&pessoas.some(q=>q!==p&&q.x===m.x&&q.y===m.y),r=!cheio&&M.caminho([o.x,o.y],[m.x,m.y]);
    if(!r)return manda(ws,{t:'nao',motivo:cheio?'Esse lugar está ocupado':mundo.porta?'Não dá para chegar aí. A porta do chefe está fechada?':'Não dá para chegar aí'});
    p.rota=[[o.x,o.y],...r];p.saiu=agora;p.x=m.x;p.y=m.y;todos({t:'ir',id:p.id,x:p.x,y:p.y})}
  if(m.t==='emo'&&EMOS.includes(m.e))todos({t:'emo',id:p.id,e:m.e});
  if(m.t==='acao'&&['toca','bolinha','cafe'].includes(m.a)){
    const o=pessoas.find(o=>o.id===m.alvo&&o!==p);
    if(o&&agora-(p.ultima||0)>1000&&(m.a!=='cafe'||p.copo)){const q=onde(o);
      if(m.a!=='toca'||perto2(p,q.x,q.y,2.5)){p.ultima=agora;if(m.a==='cafe'){p.copo=false;o.copo=true}todos({t:'acao',id:p.id,alvo:o.id,a:m.a})}}}
  if(m.t==='cafe'&&perto2(p,1,7,2)){p.copo=true;todos({t:'copo',id:p.id})}
  if(m.t==='visual'){p.v=visual(m,M.nivel(p.pontos));todos({t:'visual',id:p.id,v:p.v})}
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
  if(m.t==='tvZerar'&&tv.j.includes(p.id)){zeraTv();todos({t:'tv',tv})}
  if(m.t==='tvSair'&&tv.j.includes(p.id)){tv.j=tv.j.map(i=>i===p.id?0:i);zeraTv();todos({t:'tv',tv})}
  if(m.t==='risco'&&Array.isArray(m.r)&&m.r.length===4&&m.r.every(n=>Number.isInteger(n)&&n>=0&&n<=400)){const r=[...m.r,hex(m.cor,'#222222')];mundo.quadro.push(r);if(mundo.quadro.length>1500)mundo.quadro.shift();todos({t:'risco',r})}
  if(m.t==='apagar'){mundo.quadro=[];todos({t:'apagar'})}
  if(m.t==='ranking')manda(ws,{t:'ranking',l:ranking()});
  if(m.t==='missao'&&!p.missao)novaMissao(p);
  if(m.t==='desiste'&&p.missao){p.missao=null;p.carrega='';enviaMissao(p)}
  if(m.t==='passo'&&p.missao){const q=p.missao,s=q.passos[q.i];if(!perto2(p,s.x,s.y,1.5))return;
    if(++q.i<q.passos.length){p.carrega=q.item;return enviaMissao(p)}
    const rapido=agora<q.fim;p.missao=null;p.carrega='';enviaMissao(p);manda(ws,{t:'missaoOk',titulo:q.titulo,rapido});ganha(p,rapido?15:10,'cumpriu uma missão')}
  if(m.t==='turno'&&!p.turno){p.turno={certo:0,erro:0,fim:agora+45000,...carta()};const u=p.turno;setTimeout(()=>{if(p.turno===u)fimTurno(p)},45300);manda(ws,{t:'carta',c:u.c,resta:45000,certo:0,erro:0})}
  if(m.t==='turnoSair')fimTurno(p);
  if(m.t==='decide'&&p.turno&&agora<p.turno.fim&&agora-(p.turno.ult||0)>250){const u=p.turno,ok=!!m.ok===!u.ruim;u.ult=agora;ok?u.certo++:u.erro++;const era=u.ruim||'estava tudo certo';Object.assign(u,carta());
    manda(ws,{t:'carta',c:u.c,resta:u.fim-agora,certo:u.certo,erro:u.erro,ok,era})}
  if(m.t==='papel'&&mundo.vento){const v=mundo.vento,i=v.papeis.findIndex(a=>a.i===m.i);if(i<0||!perto2(p,v.papeis[i].x,v.papeis[i].y,1.6))return;
    v.papeis.splice(i,1);v.conta.set(p,(v.conta.get(p)||0)+1);todos({t:'papel',i:m.i,id:p.id});ganha(p,3,'');if(!v.papeis.length)fimVento()}
}

// ---------- chuva, ar-condicionado e ventania ----------
let virar=Date.now()+90000,pinga=Date.now()+60000;
setInterval(()=>{const a=Date.now();if(mundo.vento&&a>mundo.vento.fim)fimVento();
  if(!gente.size){proxVento=Math.max(proxVento,a+60000);return}
  if(!mundo.vento&&a>proxVento)ventania();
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
  else{if(++passo%3)return;if(Math.random()<.25)return todos({t:'soneca'});alvo=sorte(perto(cao,7))}
  if(alvo){cao=alvo;todos({t:'cao',...cao})}
},1500);
srv.listen(PORT,()=>console.log('SEMAP Hotel em http://localhost:'+PORT));
