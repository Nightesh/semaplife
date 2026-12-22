const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const M=require('./public/mapa.js');
const PORT=process.env.PORT||3000, SENHA=process.env.SENHA||'', MAX=4;
const arqs={'/':['index.html','text/html'],'/mapa.js':['mapa.js','text/javascript']};
const srv=http.createServer((q,r)=>{const a=arqs[q.url.split('?')[0]];if(!a){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':a[1]+'; charset=utf-8'});fs.createReadStream(path.join(__dirname,'public',a[0])).pipe(r)});
const wss=new WebSocketServer({server:srv,maxPayload:2048});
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
      p={id:prox++,nome:String(m.nome||'Visitante').slice(0,14),cor:/^#[0-9a-f]{6}$/i.test(m.cor)?m.cor:'#3377cc',x:6+gente.size,y:25};
      gente.set(ws,p);ws.send(JSON.stringify({t:'oi',id:p.id,gente:[...gente.values()]}));
      return todos({t:'chegou',p});
    }
    if(m.t==='ir'&&Number.isInteger(m.x)&&Number.isInteger(m.y)&&M.livre(m.x,m.y)){p.x=m.x;p.y=m.y;todos({t:'ir',id:p.id,x:p.x,y:p.y})}
    if(m.t==='fala')todos({t:'fala',id:p.id,texto:String(m.texto).slice(0,80)});
  });
  ws.on('close',()=>{const p=gente.get(ws);if(p){gente.delete(ws);todos({t:'saiu',id:p.id})}});
});
srv.listen(PORT,()=>console.log('SEMAP Hotel em http://localhost:'+PORT));
