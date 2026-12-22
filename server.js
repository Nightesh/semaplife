const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const M=require('./mapa.js');
const PORT=process.env.PORT||3000, SENHA=process.env.SENHA||'', MAX=4;
const arqs={'/':['index.html','text/html'],'/mapa.js':['mapa.js','text/javascript']};
const srv=http.createServer((q,r)=>{const a=arqs[q.url.split('?')[0]];if(!a){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':a[1]+'; charset=utf-8'});fs.createReadStream(path.join(__dirname,a[0])).pipe(r)});
const wss=new WebSocketServer({server:srv,maxPayload:2048});
const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d;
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
      p={id:prox++,nome:String(m.nome||'Visitante').slice(0,14),cor:hex(m.cor,'#3377cc'),pele:hex(m.pele,'#d9a577'),tinta:hex(m.tinta,'#2a1c14'),cabelo:['curto','longo','coque','careca'].includes(m.cabelo)?m.cabelo:'curto',x:18+gente.size,y:25};
      gente.set(ws,p);ws.send(JSON.stringify({t:'oi',id:p.id,gente:[...gente.values()]}));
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
    if(m.t==='digitando')todos({t:'digitando',id:p.id});
    if(m.t==='fala')todos({t:'fala',id:p.id,texto:String(m.texto).slice(0,80)});
  });
  ws.on('close',()=>{const p=gente.get(ws);if(p){gente.delete(ws);todos({t:'saiu',id:p.id})}});
});
srv.listen(PORT,()=>console.log('SEMAP Hotel em http://localhost:'+PORT));
