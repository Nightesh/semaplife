// Mapa compartilhado entre servidor e navegador. Para mudar um móvel, edite aqui.
(function(g){
const W=30,H=28,chao={},objs=[],bloq=new Set();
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
const assentos=new Set();for(const o of objs)if(o.t==='cadeira'||o.t==='banco')for(let i=0;i<o.w;i++)assentos.add((o.x+i)+','+o.y);
const opcoes={ // primeira opção = padrão
 cabelo:['curto','longo','cacheado','black','rabo','tranca','coque','topete','careca'],
 roupa:['camiseta','social','vestido','saia'], rosto:['nada','oculos','barba','bigode','oculos e barba'],
 chapeu:['nada','gorro','bone','fone','capacete','palha','coroa'], extra:['nada','cracha','mochila'],
 mao:['nada','garrafa','pasta','guarda-chuva'], pet:['nenhum','gato','cachorrinho','passarinho','capivara','arara'],
 titulo:['nenhum','Rei do café','Dono da impressora','Fã do arquivo','Sextou','Em reunião','Chefia']};
const cores={cor:'#d96a7c',calca:'#33415c',pele:'#d9a577',tinta:'#2a1c14'};
const porta=f=>f?bloq.add('23,21'):bloq.delete('23,21');
// itens que só liberam a partir de um nível
const trava={chapeu:{palha:2,coroa:6},pet:{capivara:3,arara:4}};
// cargos do jogo: [nome, pontos necessários]
const niveis=[['Estagiário',0],['Auxiliar',60],['Assistente',160],['Técnico',320],['Analista',560],['Coordenador',900],['Diretor',1400],['Lenda da SEMAP',2200]];
const nivel=pts=>{let n=1;niveis.forEach((v,i)=>{if(pts>=v[1])n=i+1});return n};
const livre=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!bloq.has(x+','+y);
// caminho mais curto desviando dos móveis; null quando não dá para chegar
function caminho(a,b){const k=p=>p[0]+','+p[1],fim=k(b),de={[k(a)]:null},fila=[a];
  for(let i=0;i<fila.length;i++){const p=fila[i];if(k(p)===fim){const r=[];for(let q=p;de[k(q)];q=de[k(q)])r.unshift(q);return r}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[p[0]+dx,p[1]+dy],c=k(n);if(!(c in de)&&(livre(...n)||(c===fim&&assentos.has(c)))){de[c]=p;fila.push(n)}}}
  return null}
const M={porta,trava,niveis,nivel,caminho,livre,W,H,chao,objs,opcoes,cores,assento:(x,y)=>assentos.has(x+','+y)};
if(typeof module!=='undefined')module.exports=M;else g.MAPA=M;
})(this);
