const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const M=require('./mapa.js');
const PORT=process.env.PORT||3000, SENHA=process.env.SENHA||'', MAX=Number(process.env.MAX)||12;
const arqs={'/':['index.html','text/html'],'/mapa.js':['mapa.js','text/javascript'],'/extras.js':['extras.js','text/javascript']};
const srv=http.createServer((q,r)=>{const a=arqs[q.url.split('?')[0]];if(!a){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':a[1]+'; charset=utf-8'});fs.createReadStream(path.join(__dirname,a[0])).pipe(r)});
const wss=new WebSocketServer({server:srv,maxPayload:2048});
const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d;
const visual=m=>{const v={};for(const k in M.cores)v[k]=hex(m[k],M.cores[k]);for(const k in M.opcoes)v[k]=M.opcoes[k].includes(m[k])?m[k]:M.opcoes[k][0];return v};
const gente=new Map();let prox=1;
const todos=m=>{const s=JSON.stringify(m);for(const ws of gente.keys())if(ws.readyState===1)ws.send(s)};
wss.on('connection',ws=>{
  ws.on('error',()=>{});
  ws.on('message',raw=>{
    let m;try{m=JSON.parse(raw)}catch{return}
    if(!m)return;
    let p=gente.get(ws);
    if(!p){
      if(m.t!=='entrar')return;
      const erro=SENHA&&m.senha!==SENHA?'Senha errada':gente.size>=MAX?'Sala cheia':'';
      if(erro){ws.send(JSON.stringify({t:'erro',erro}));return ws.close()}
      p={id:prox++,nome:String(m.nome||'Visitante').slice(0,14),...visual(m),x:18+gente.size%11,y:25};
      gente.set(ws,p);p.status='';p.mesa=mesa(m.mesa,p);ws.send(JSON.stringify({t:'oi',id:p.id,gente:[...gente.values()],cao,travada,mundo}));
      return todos({t:'chegou',p});
    }
    if(m.t==='ir'&&Number.isInteger(m.x)&&Number.isInteger(m.y)&&(M.livre(m.x,m.y)||(M.assento(m.x,m.y)&&![...gente.values()].some(o=>o!==p&&o.x===m.x&&o.y===m.y)))){p.x=m.x;p.y=m.y;todos({t:'ir',id:p.id,x:p.x,y:p.y})}
    if(m.t==='emo'&&['👋','😂','❤️','☕','👍','💃'].includes(m.e))todos({t:'emo',id:p.id,e:m.e});
    if(m.t==='acao'&&['toca','bolinha','cafe'].includes(m.a)){
      const o=[...gente.values()].find(o=>o.id===m.alvo&&o!==p),agora=Date.now();
      if(o&&agora-(p.ultima||0)>1000&&(m.a!=='cafe'||p.copo)&&(m.a!=='toca'||Math.hypot(o.x-p.x,o.y-p.y)<=2)){p.ultima=agora;
        if(m.a==='cafe'){p.copo=false;o.copo=true}
        todos({t:'acao',id:p.id,alvo:o.id,a:m.a})}
    }
    if(m.t==='cafe'&&Math.hypot(p.x-1,p.y-7)<=2){p.copo=true;todos({t:'copo',id:p.id})}
    if(m.t==='visual'){Object.assign(p,visual(m));todos({t:'visual',id:p.id,v:visual(m)})}
    if(m.t==='carinho'&&Math.hypot(p.x-cao.x,p.y-cao.y)<=3){segue=p;segueAte=Date.now()+30000;todos({t:'carinho',id:p.id})}
    if(m.t==='tapa'&&travada&&Math.hypot(p.x-23,p.y-15)<=2&&Date.now()-(p.tapa||0)>600){p.tapa=Date.now();travada--;if(!travada)proxima=Date.now()+sorteio();todos({t:'impressora',travada,id:p.id})}
    extra(ws,p,m);
    if(m.t==='digitando')todos({t:'digitando',id:p.id});
    if(m.t==='fala')todos({t:'fala',id:p.id,texto:String(m.texto).slice(0,80)});
  });
  ws.on('close',()=>{const p=gente.get(ws);if(p){gente.delete(ws);mundo.tv.j=mundo.tv.j.map(i=>i===p.id?0:i);todos({t:'saiu',id:p.id});todos({t:'tv',tv:mundo.tv})}});
});
// estado compartilhado dos objetos
const mundo={radio:0,porta:false,chuva:false,poca:null,bolo:0,assando:false,tv:{b:Array(9).fill(''),j:[0,0],vez:0},quadro:[]};
const DECO=['planta','foto','caneca','boneco'];
function mesa(v,p){if(!v||typeof v!=='object')return null;const {x,y}=v;
  if(!M.objs.some(o=>o.t==='mesa'&&o.x===x&&o.y===y&&o.x>=18&&o.y<17))return null;
  if([...gente.values()].some(o=>o!==p&&o.mesa&&o.mesa.x===x&&o.mesa.y===y))return null;
  return{x,y,deco:Array.isArray(v.deco)?DECO.filter(d=>v.deco.includes(d)):[]}}
const perto2=(p,x,y,d=3)=>Math.hypot(p.x-x,p.y-y)<=d;
function ganhou(b){return[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(([a,c,d])=>b[a]&&b[a]===b[c]&&b[a]===b[d])}
function extra(ws,p,m){
  const tv=mundo.tv;
  if(m.t==='status'){p.status=['','Ocupado','Almoçando','Volto já'].includes(m.s)?m.s:'';todos({t:'status',id:p.id,s:p.status})}
  if(m.t==='mesa'){p.mesa=mesa(m.mesa,p);todos({t:'mesa',id:p.id,mesa:p.mesa})}
  if(m.t==='cochicho'){for(const[w,o]of gente)if(o.id===m.alvo&&o!==p){const msg=JSON.stringify({t:'cochicho',id:p.id,alvo:o.id,texto:String(m.texto).slice(0,80)});w.send(msg);ws.send(msg)}}
  if(m.t==='radio'&&[0,1,2,3].includes(m.n)){mundo.radio=m.n;todos({t:'radio',n:m.n,id:p.id})}
  if(m.t==='porta'){const ocupado=[...gente.values()].some(o=>o.x===23&&o.y===21)||(cao.x===23&&cao.y===21);
    if(mundo.porta||!ocupado){mundo.porta=!mundo.porta;M.porta(mundo.porta);todos({t:'porta',f:mundo.porta,id:p.id})}}
  if(m.t==='lanche'&&perto2(p,2,11)){p.lanche=Date.now();todos({t:'emo',id:p.id,e:['🥪','🍌','🧃','🍪'][Math.random()*4|0]})}
  if(m.t==='bolo'&&perto2(p,1,10)&&!mundo.assando&&!mundo.bolo){mundo.assando=true;todos({t:'bolo',assando:true,bolo:0,id:p.id});
    setTimeout(()=>{mundo.assando=false;mundo.bolo=8;todos({t:'bolo',assando:false,bolo:8})},15000)}
  if(m.t==='fatia'&&mundo.bolo&&perto2(p,6,8,4)){mundo.bolo--;todos({t:'bolo',assando:false,bolo:mundo.bolo,comeu:p.id})}
  if(m.t==='secar'&&mundo.poca&&perto2(p,mundo.poca.x,mundo.poca.y,2)){mundo.poca=null;todos({t:'poca',poca:null,id:p.id})}
  if(m.t==='tvEntrar'&&!tv.j.includes(p.id)){const i=tv.j.indexOf(0);if(i>=0){tv.j[i]=p.id;todos({t:'tv',tv})}}
  if(m.t==='tvJogar'&&tv.j[tv.vez]===p.id&&tv.j[0]&&tv.j[1]&&Number.isInteger(m.i)&&tv.b[m.i]===''&&!ganhou(tv.b)){tv.b[m.i]='XO'[tv.vez];if(!ganhou(tv.b))tv.vez=1-tv.vez;todos({t:'tv',tv})}
  if(m.t==='tvZerar'&&tv.j.includes(p.id)){tv.b=Array(9).fill('');tv.vez=0;todos({t:'tv',tv})}
  if(m.t==='tvSair'){tv.j=tv.j.map(i=>i===p.id?0:i);tv.b=Array(9).fill('');tv.vez=0;todos({t:'tv',tv})}
  if(m.t==='risco'&&Array.isArray(m.r)&&m.r.length===4&&m.r.every(n=>Number.isInteger(n)&&n>=0&&n<=400)){const r=[...m.r,hex(m.cor,'#222222')];mundo.quadro.push(r);if(mundo.quadro.length>1500)mundo.quadro.shift();todos({t:'risco',r})}
  if(m.t==='apagar'){mundo.quadro=[];todos({t:'apagar'})}
}
// chuva de vez em quando e ar-condicionado pingando
let virar=Date.now()+90000,pinga=Date.now()+60000;
setInterval(()=>{if(!gente.size)return;const a=Date.now();
  if(a>virar){mundo.chuva=!mundo.chuva;virar=a+(mundo.chuva?60000:150000)+Math.random()*60000;todos({t:'chuva',c:mundo.chuva})}
  if(!mundo.poca&&a>pinga){const l=[[19,3],[24,3],[23,9],[28,9],[19,16]];const[x,y]=l[Math.random()*l.length|0];mundo.poca={x,y};pinga=a+120000;todos({t:'poca',poca:mundo.poca})}
},2000);
// cachorro e impressora ficam no servidor, para todos verem a mesma coisa
let cao={x:10,y:26},segue=null,segueAte=0,travada=0;
const sorteio=()=>60000+Math.random()*120000;let proxima=Date.now()+30000;
function perto(de,n){const v=new Set([de.x+','+de.y]),r=[];let borda=[[de.x,de.y]];
  for(let i=0;i<n;i++){const nova=[];for(const[x,y]of borda)for(const[a,b]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(M.livre(a,b)&&!v.has(a+','+b)){v.add(a+','+b);nova.push([a,b]);r.push({x:a,y:b})}borda=nova}
  return r}
let passo=0;
setInterval(()=>{
  if(!gente.size){proxima=Math.max(proxima,Date.now()+30000);return}
  if(!travada&&Date.now()>proxima){travada=3;todos({t:'impressora',travada})}
  let alvo;
  if(segue&&Date.now()<segueAte&&[...gente.values()].includes(segue)){const l=perto(segue,1);alvo=l[0];if(Math.hypot(cao.x-segue.x,cao.y-segue.y)<=1.5)return}
  else{if(++passo%3)return;if(Math.random()<.25)return todos({t:'soneca'});const l=perto(cao,7);alvo=l[Math.random()*l.length|0]}
  if(alvo){cao=alvo;todos({t:'cao',...cao})}
},1500);
srv.listen(PORT,()=>console.log('SEMAP Hotel em http://localhost:'+PORT));
