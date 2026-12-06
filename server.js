const http=require("http"),fs=require("fs"),path=require("path");
const {WebSocketServer}=require("ws");
const {Room}=require("./game");
const PORT=process.env.PORT||3000,rooms=new Map();
const page=path.join(__dirname,"public","index.html");
const server=http.createServer((req,res)=>{
 if(req.url=="/healthz"){res.writeHead(200);return res.end("ok")}
 if(req.url=="/"||req.url.startsWith("/?")){res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-cache"});return fs.createReadStream(page).pipe(res)}
 res.writeHead(404);res.end("404")});
const wss=new WebSocketServer({server,maxPayload:2048});
const code=()=>{let c;do c=Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(Math.random()*24)]).join("");while(rooms.has(c));return c};
const tx=(ws,o)=>ws.readyState==1&&ws.send(JSON.stringify(o));
const idOk=s=>typeof s=="string"&&/^[a-z0-9]{6,20}$/.test(s);
function leave(ws,hard){const r=rooms.get(ws.room);if(r&&ws.pid)r.drop(ws.pid,hard);ws.room=null}
wss.on("connection",ws=>{
 ws.alive=true;ws.on("pong",()=>ws.alive=true);ws.hits=[];
 ws.on("message",raw=>{
  const n=Date.now();ws.hits=ws.hits.filter(t=>n-t<1000);if(ws.hits.push(n)>8)return;
  let m;try{m=JSON.parse(raw)}catch{return}
  if(!m||typeof m.t!="string")return;
  if(m.t=="hello"){if(idOk(m.id))ws.pid=m.id;return}
  if(!ws.pid)return;
  const r=rooms.get(ws.room);
  switch(m.t){
   case "create":{leave(ws,true);const c=code(),room=new Room(c,k=>rooms.delete(k));rooms.set(c,room);ws.room=c;room.add(ws.pid,m.n,ws);break}
   case "join":case "rejoin":{const c=String(m.code||"").toUpperCase().slice(0,4),room=rooms.get(c);
    if(!room||(m.t=="rejoin"&&!room.p.has(ws.pid))){tx(ws,{t:m.t=="rejoin"?"gone":"err",m:"Salle introuvable. Vérifie le code."});break}
    if(ws.room!=c)leave(ws,true);ws.room=c;if(!room.add(ws.pid,m.n||(room.p.get(ws.pid)||{}).n,ws)){ws.room=null;tx(ws,{t:"err",m:"Salle pleine (12 joueurs max)."})}break}
   case "start":r&&r.start(ws.pid);break;
   case "end":r&&r.finish(ws.pid);break;
   case "buzz":r&&r.buzz(ws.pid);break;
   case "ans":r&&r.answer(ws.pid,m.v);break;
   case "leave":leave(ws,true);tx(ws,{t:"gone"});break}});
 ws.on("close",()=>leave(ws,false))});
setInterval(()=>wss.clients.forEach(w=>{if(!w.alive)return w.terminate();w.alive=false;w.ping()}),30000);
server.listen(PORT,()=>console.log("Jeu QPUC sur le port "+PORT));
