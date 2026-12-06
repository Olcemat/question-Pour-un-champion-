const {QB,CB}=require("./questions");
const CL=9000,REV=5000,IDLE=10*60*1000;
const rnd=n=>Math.floor(Math.random()*n);
const sh=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const W=["un","deux","trois","quatre","cinq","six","sept","huit","neuf","dix","onze","douze","treize"];
const A="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
class Bag{constructor(a){this.a=a;this.u=[]}next(){if(this.u.length>=this.a.length)this.u=[];let i;do i=rnd(this.a.length);while(this.u.includes(i));this.u.push(i);return this.a[i]}}
function mk(t,c,o,e,pts){o=sh(o);return {q:{ty:"q",t,o,pts},c:o.indexOf(c),e}}
function numq(t,c,e){const s=new Set([c]);while(s.size<4){const v=c+rnd(11)-5;if(v>0)s.add(v)}return mk(t,String(c),[...s].map(String),e,2)}
// Générateur illimité d'énigmes de logique / suites
function gen(){const k=rnd(8),seq=a=>a.join(" ; ")+" ; ?";
if(k==0){const a=rnd(9)+1,d=rnd(7)+2;return numq(seq([0,1,2,3,4].map(i=>a+d*i)),a+d*5,"On ajoute "+d+" à chaque fois.")}
if(k==1){const a=rnd(3)+1,m=rnd(2)+2;return numq(seq([0,1,2,3].map(i=>a*m**i)),a*m**4,"On multiplie par "+m+" à chaque fois.")}
if(k==2){const ix=sh([...W.keys()]).slice(0,5),f=i=>i+1+W[i].length;return numq(ix.slice(0,4).map(i=>W[i]+" = "+f(i)).join(" ; ")+" ; "+W[ix[4]]+" = ?",f(ix[4]),"Valeur du nombre + nombre de lettres de son nom.")}
if(k==3){let w="";for(let i=0;i<3;i++)w+=A[rnd(10)];const v=[...w].reduce((a,c)=>a+c.charCodeAt(0)-64,0);return numq("A=1, B=2, C=3… Quelle est la valeur du mot "+w+" (somme des lettres) ?",v,"On additionne la position de chaque lettre dans l’alphabet.")}
if(k==4){const s=rnd(5),d=rnd(3)+2,c=A[s+d*5],o=new Set([c]);while(o.size<4)o.add(A[rnd(26)]);return mk(seq([0,1,2,3,4].map(i=>A[s+d*i])),c,[...o],"On avance de "+d+" lettres à chaque fois.",2)}
if(k==5){const p=rnd(2)+2,o=rnd(3);return numq(seq([1,2,3,4,5].map(i=>(i+o)**p)),(6+o)**p,"Ce sont des "+(p==2?"carrés":"cubes")+" : ("+(6+o)+")^"+p+".")}
if(k==6){const a=rnd(5)+1,s=[a];for(let i=1;i<5;i++)s.push(s[i-1]+i);return numq(seq(s),s[4]+5,"On ajoute 1, puis 2, puis 3, puis 4, puis 5.")}
const a=rnd(10)+10,x=rnd(5)+4,y=rnd(3)+1,s=[a];for(let i=1;i<5;i++)s.push(s[i-1]+(i%2?x:-y));return numq(seq(s),s[4]+x,"On alterne : +"+x+" puis −"+y+".")}
class Room{
constructor(code,onEmpty){Object.assign(this,{code,onEmpty,p:new Map(),ph:"lobby",g:0,r:0,n:0,q:null,ans:null,ci:0,left:0,tot:1,rev:null,host:null,t0:0,t1:0,bq:new Bag(QB),bc:new Bag(CB),idle:Date.now()});this.iv=setInterval(()=>this.tick(),500)}
online(){return [...this.p.values()].filter(x=>x.ws)}
add(id,n,ws){let p=this.p.get(id);if(!p){if(this.p.size>=12)return null;p={id,s:0,a:null,ok:0,w:0};this.p.set(id,p)}p.n=String(n||"Joueur").slice(0,14);p.ws=ws;if(!this.host||!(this.p.get(this.host)||{}).ws)this.host=id;this.send();return p}
drop(id,hard){const p=this.p.get(id);if(!p)return;p.ws=null;if(hard||this.ph=="lobby")this.p.delete(id);if(this.host==id){const o=this.online()[0];this.host=o?o.id:null}this.send()}
start(id){if(id==this.host&&this.ph=="lobby")this.next()}
finish(id){if(id==this.host&&this.ph!="lobby"){this.ph="end";this.send()}}
next(){const g=++this.g;this.r=Math.floor((g-1)/5)%3;this.n=(g-1)%5+1;this.ph="q";this.rev=null;this.ci=0;this.t0=Date.now();
this.p.forEach(p=>{p.a=null;p.ok=0;p.w=0});
if(this.r==1){const it=this.bc.next();this.ans={ty:"c",a:it.a,c:it.c,name:it.a[0]};this.q={ty:"c",t:"Qui ou quoi suis-je ?",cl:[it.c[0]]}}
else{let x;if(this.r==0){const b=this.bq.next();x=mk(b[0],b[1],b.slice(1),"",1)}else x=gen();this.ans={ty:"q",c:x.c,e:x.e};this.q=x.q}
this.tick()}
answer(id,v){const p=this.p.get(id);if(!p||this.ph!="q")return;
if(this.ans.ty=="c"){if(p.ok)return;if(this.ans.a.includes(norm(String(v).slice(0,60)))){p.ok=1;p.s+=4-this.ci}else p.w++}
else{v=+v;if(p.a!=null||!(v>=0&&v<4))return;p.a=v;if(v==this.ans.c){p.ok=1;p.s+=this.q.pts}}this.send()}
done(){const o=this.online();return o.length>0&&o.every(p=>p.ok||(this.ans.ty=="q"&&p.a!=null))}
reveal(){this.ph="rev";this.t1=Date.now();this.rev=this.ans.ty=="c"?{a:this.ans.name}:{i:this.ans.c,e:this.ans.e};this.send()}
tick(){const n=Date.now();if(this.online().length)this.idle=n;else if(n-this.idle>IDLE){clearInterval(this.iv);return this.onEmpty(this.code)}
if(this.ph=="q"){const el=n-this.t0;
if(this.ans.ty=="c"){this.ci=Math.min(3,Math.floor(el/CL));this.q.cl=this.ans.c.slice(0,this.ci+1);this.left=(this.ci+1)*CL-el;this.tot=CL;if(el>=4*CL||this.done())return this.reveal()}
else{this.tot=this.r==0?15000:25000;this.left=this.tot-el;if(this.left<=0||this.done())return this.reveal()}}
else if(this.ph=="rev"){this.left=REV-(n-this.t1);this.tot=REV;if(this.left<=0&&this.online().length)return this.next()}
this.send()}
view(p){return {t:"state",code:this.code,ph:this.ph,g:this.g,r:this.r,n:this.n,q:this.q,ci:this.ci,left:this.left,tot:this.tot,rev:this.rev,host:this.host,
players:[...this.p.values()].map(x=>({id:x.id,n:x.n,s:x.s,d:this.ph=="q"&&(x.ok||x.a!=null)?1:0,on:!!x.ws})),me:{id:p.id,a:p.a,ok:p.ok,w:p.w}}}
send(){for(const p of this.p.values())if(p.ws&&p.ws.readyState==1)p.ws.send(JSON.stringify(this.view(p)))}
}
module.exports={Room};
