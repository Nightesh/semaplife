// Mapa compartilhado entre servidor e navegador. Para mudar um móvel, edite aqui.
(function(g){
const W=30,H=28,X0=-50,X1=54,Y0=-17,Y1=52,LX=X1-X0,chao={},objs=[],bloq=new Set();
function area(x,y,w,h,c){for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)chao[i+','+j]=c}
function ob(t,x,y,w=1,d=1){objs.push({t,x,y,w,d});for(let i=x;i<x+w;i++)for(let j=y;j<y+d;j++)bloq.add(i+','+j)}
function parede(x,y,w,d){ob('parede',x,y,w,d)}
area(0,0,W,H,'#8f938f');                       // calçada e passagem
// esquerda: prédio 2 (banheiros ao fundo, cozinha, arquivo na frente)
area(1,1,12,3,'#cfe0e4'); area(1,5,12,7,'#e6e6e0'); area(1,13,12,11,'#a89078');
// direita: prédio 1 (salão, recepção e sala do chefe na frente)
area(17,1,12,17,'#c7b299'); area(17,19,6,5,'#c7b299'); area(24,19,5,5,'#b39c7c');
// paredes do prédio 2 (porta lateral da cozinha em x=13, y 6-7)
parede(0,0,14,1); parede(0,1,1,23); parede(13,1,1,5); parede(13,8,1,16);
parede(1,4,2,1); parede(4,4,6,1); parede(11,4,2,1); parede(6,1,1,3);
parede(1,12,5,1); parede(8,12,5,1); parede(0,24,4,1); parede(6,24,8,1);
// paredes do prédio 1 (porta dos fundos abre na lateral em x=16, y 6-7)
parede(16,0,14,1); parede(16,1,1,5); parede(16,8,1,16); parede(29,1,1,23);
parede(17,18,4,1); parede(23,18,6,1); parede(23,19,1,2); parede(23,22,1,2);
parede(16,24,3,1); parede(21,24,9,1);
// salão
for(const y of [4,7,10,13]) for(const x of [18,20,25,27]){ob('mesa',x,y,2,1);ob('cadeira',x,y+1)}
ob('estante',17,3,1,2); ob('estante',17,11,1,2); ob('estante',28,2,1,2); ob('estante',28,15,1,2);
ob('arquivo',18,1,4,1); ob('tv',22,1); ob('noel',23,1); ob('arvore',24,1); ob('arquivo',25,1,4,1);
ob('banco',21,2,4,1); ob('impressora',23,15); ob('quadro',17,7,1,2); ob('radio',1,5); ob('arvore',28,17);
// recepção e sala do chefe
ob('mesa',17,21,2,1); ob('cadeira',17,22); ob('mesa',25,21,3,1); ob('cadeira',26,22); ob('armario',28,19,1,2);
// banheiros
ob('vaso',1,1); ob('pia',5,1); ob('pia',7,1); ob('vaso',12,1);
// cozinha
ob('mesacozinha',4,8,5,1); for(const x of [5,6,7]) ob('cadeira',x,5);
ob('pia',1,8,1,2); ob('fogao',1,10); ob('cafeteira',1,7); ob('geladeira',2,11); ob('geladeira',3,11); ob('armario',4,11); ob('estante',9,11,3,1);
// arquivo
ob('estante',1,14,1,9); ob('estante',12,14,1,9); ob('estante',1,13,3,1); ob('estante',9,13,3,1);
ob('arquivo',3,15,1,6); ob('mesa',7,15,2,6);
// frente
ob('moto',25,26,2,1); ob('arvore',28,26);

// ---------- bairro (ruas e lugares do OpenStreetMap, distâncias reduzidas para o jogo) ----------
// zonas de piso: [tipo, x, y, largura, profundidade]
const zonas=[['calcada',-70,28,150,1],['calcada',-70,34,150,1],['calcada',-70,-8,150,1],['calcada',-70,-16,150,1],
 ['calcada',-15,-8,6,37],['calcada',-39,-8,6,37],['calcada',46,-8,6,37],
 ['praca',-33,-7,18,35],['quadra',-30,12,10,16],['patio',-9,22,9,6],['patio',-41,6,2,10],['patio',-19,37,12,12],['patio',-21,35,3,3],['patio',32,-7,14,17],['patio',12,-7,4,8],
 ['rua',-70,29,150,5],['rua',-14,-8,4,37],['rua',-38,-8,4,37],['rua',47,-8,4,37],['rua',-70,-11,150,3],['rua',-70,-15,150,3]];
const ruas=[['RUA RIO MADEIRA','x',[-40,-3,32],31.5],['RUA JARAQUI','y',[16,-1],-12],['RUA MATRINXÃ','y',[18,0],-36],['RUA TAMBAQUI','y',[18,0],49],['AV. CEL. JORGE TEIXEIRA','x',[-26,8,38],-9.5]];
const faixas=[[17.6,'x'],[-21.4,'x']];
ob('camara',-8,12,6,10); ob('correios',-47,8,6,6); ob('igreja',-29,39,10,7);
ob('casa',34,13,6,5); ob('casa',40,20,5,5); ob('casa',6,38,6,5); ob('mercadinho',15,38,8,6); ob('casa',27,39,6,5); ob('casa',38,38,6,6); ob('casa',-46,20,5,5); ob('casa',-46,-5,5,5); ob('casa',-44,39,6,5);
// feira
for(const y of [-5,-1,3,7]) for(const x of [34,38,42]) ob('barraca',x,y,2,1);
// praça: alimentação, mastros, bancos
for(const x of [-32,-27,-22]) ob('quiosque',x,-6,3,2);
for(const[x,y]of[[-30,0],[-25,1],[-20,0],[-28,5],[-22,5]]){ob('guardasol',x,y);ob('cadeira',x-1,y);ob('cadeira',x+1,y)}
for(const x of [-27,-25,-23]) ob('mastro',x,9);
for(const[x,y]of[[-32,9],[-20,9],[-18,14],[-18,20],[-33,16],[-33,22],[-14,46],[-14,38]]) ob('banquinho',x,y,2,1);
for(const x of [-42,-24,-6,5,16,27,40]) ob('poste',x,28);
for(const[x,y]of[[-17,2],[-17,24],[-31,7],[-9,41],[33,10],[45,-7]]) ob('poste',x,y);
ob('placa',-10,27); ob('placa',-34,27); ob('placa',46,27);
// vegetação espalhada, sempre igual para todo mundo
const sorteado=(x,y)=>{let h=Math.imul(x+500,374761393)+Math.imul(y+500,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
for(const[ax,ay,aw,ad]of[[-33,-3,2,30],[-17,-6,2,30],[-9,-7,20,5],[17,-7,14,5],[31,11,3,16],[-7,-1,6,11],[-49,-7,8,34],[52,-7,2,34],[-49,36,18,16],[-17,48,22,4],[-5,36,10,14],[24,36,30,16]])
  for(let x=ax;x<ax+aw;x++)for(let y=ay;y<ay+ad;y++){const n=sorteado(x,y);if(n>.13)continue;
    let ok=true;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(bloq.has((x+i)+','+(y+j)))ok=false;
    if(ok)ob(n<.045?'mangueira':n<.085?'acai':'arbusto',x,y)}
const dentro=(x,y)=>(x>=1&&x<13&&y>=1&&y<24)||(x>=17&&x<29&&y>=1&&y<24);
function lugar(x,y){
 if(x>=0&&x<30&&y>=0&&y<24.5)return x>=17?(y<18?'Salão':x>23?'Sala do chefe':'Recepção'):x>13?'Passagem':y<4?'Banheiro':y<12?'Cozinha':'Arquivo';
 if(y>=28&&y<35)return'Rua Rio Madeira';if(y>=35)return x>-31&&x<-6?'Igreja de São João Batista':'Outro lado da rua';if(y<-7)return'Av. Cel. Jorge Teixeira';
 if(x>=-15&&x<-9)return'Rua Jaraqui';if(x>=-39&&x<-33)return'Rua Matrinxã';if(x>=46)return'Rua Tambaqui';
 if(x>=-33&&x<-15)return y>=12&&x>=-30&&x<-20?'Quadra':y<8?'Praça de Alimentação':'Praça dos Três Poderes';
 if(x<-39)return y>5&&y<16?'Correios':'Rua Matrinxã';if(x<0)return'Câmara de Iranduba';if(x>=32&&y<11)return'Feira João Cândido';return y>=24?'Frente da SEMAP':'Fundos da SEMAP'}
// pontos de interesse com a posição real aproximada, para abrir no Google Maps
const pontos=[['SEMAP',22,26,-3.279956,-60.184177],['Câmara de Iranduba',-5,23,-3.280138,-60.184408],['Quadra',-25,20,-3.280519,-60.184579],['Praça de Alimentação',-25,3,-3.280305,-60.184987],['Correios',-41,11,-3.280519,-60.185373],['Igreja de São João Batista',-18,42,-3.280841,-60.184102],['Feira João Cândido',39,1,-3.279044,-60.184612]];
const assentos=new Set();for(const o of objs)if(o.t==='cadeira'||o.t==='banco')for(let i=0;i<o.w;i++)assentos.add((o.x+i)+','+o.y);
const opcoes={ // primeira opção = padrão
 cabelo:['curto','longo','cacheado','black','rabo','tranca','coque','topete','careca'],
 roupa:['camiseta','social','vestido','saia'], rosto:['nada','oculos','barba','bigode','oculos e barba','escuros'],
 chapeu:['nada','gorro','bone','fone','capacete','palha','coroa','chef','flores','cartola'], extra:['nada','cracha','mochila','capa'],
 mao:['nada','garrafa','pasta','guarda-chuva'], pet:['nenhum','gato','cachorrinho','passarinho','capivara','arara','boto'],
 titulo:['nenhum','Rei do café','Dono da impressora','Fã do arquivo','Sextou','Em reunião','Chefia']};
const cores={cor:'#d96a7c',calca:'#33415c',pele:'#d9a577',tinta:'#2a1c14'};
const porta=f=>f?bloq.add('23,21'):bloq.delete('23,21');
// itens que só liberam a partir de um nível
const trava={chapeu:{palha:2,coroa:6},pet:{capivara:3,arara:4}};
// cargos do jogo: [nome, pontos necessários]
const niveis=[['Estagiário',0],['Auxiliar',60],['Assistente',160],['Técnico',320],['Analista',560],['Coordenador',900],['Diretor',1400],['Lenda da SEMAP',2200]];
const nivel=pts=>{let n=1;niveis.forEach((v,i)=>{if(pts>=v[1])n=i+1});return n};
// itens da lojinha, pagos com moedas
const loja={escuros:['rosto','Óculos escuros',60],chef:['chapeu','Chapéu de chef',80],flores:['chapeu','Coroa de flores',100],cartola:['chapeu','Cartola',140],capa:['extra','Capa de herói',200],boto:['pet','Boto-cor-de-rosa',350],
 luminaria:['deco','Luminária',50],globo:['deco','Globo',60],aquario:['deco','Aquário',90],trofeu:['deco','Troféu',150],gamer:['deco','Cadeira gamer',180]};
const livre=(x,y)=>x>=X0&&y>=Y0&&x<X1&&y<Y1&&!bloq.has(x+','+y);
// caminho mais curto desviando dos móveis; null quando não dá para chegar
function caminho(a,b,portaAberta){const id=(x,y)=>(y-Y0)*LX+x-X0,fim=id(b[0],b[1]),ini=id(a[0],a[1]),de=new Int32Array(LX*(Y1-Y0)).fill(-1),fila=[ini];
  if(!livre(...b)&&!assentos.has(b+'')&&!(portaAberta&&b+''==='23,21'))return null;de[ini]=ini;
  for(let i=0;i<fila.length;i++){const p=fila[i],x=p%LX+X0,y=(p/LX|0)+Y0;
    if(p===fim){const r=[];for(let q=p;q!==ini;q=de[q])r.push([q%LX+X0,(q/LX|0)+Y0]);return r.reverse()}
    for(const[u,v]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){if(u<X0||v<Y0||u>=X1||v>=Y1)continue;const c=id(u,v);
      if(de[c]<0&&(c===fim||livre(u,v)||(portaAberta&&u===23&&v===21))){de[c]=p;fila.push(c)}}}
  return null}
const M={X0,X1,Y0,Y1,zonas,ruas,faixas,dentro,lugar,pontos,loja,sorteado,porta,trava,niveis,nivel,caminho,livre,W,H,chao,objs,opcoes,cores,assento:(x,y)=>assentos.has(x+','+y)};
if(typeof module!=='undefined')module.exports=M;else g.MAPA=M;
})(this);
