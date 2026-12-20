const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const html=fs.readFileSync(path.join(__dirname,'index.html'));
const srv=http.createServer((q,r)=>{r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});r.end(html)});
const wss=new WebSocketServer({server:srv,maxPayload:4096});
const rooms=new Map();let n=0;const num=(v,a,b)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):0;
wss.on('connection',(ws,req)=>{
 const key=(new URL(req.url,'http://x').searchParams.get('room')||'main').slice(0,32);
 if(!rooms.has(key))rooms.set(key,new Map());const room=rooms.get(key);
 if(room.size>=8){ws.close();return}
 const id='p'+(++n).toString(36);const me={ws,p:{},t0:0,c:0};
 const peers={};for(const [k,v] of room)peers[k]=v.p;room.set(id,me);
 ws.send(JSON.stringify({t:'hello',id,peers}));
 ws.on('message',d=>{const now=Date.now();if(now-me.t0>1000){me.t0=now;me.c=0}if(++me.c>40)return;let m;try{m=JSON.parse(d)}catch(e){return}if(m.t!=='p'||!m.p||typeof m.p!=='object')return;const q=m.p;
  const p={nm:String(q.nm||'Игрок').slice(0,12),m:num(q.m,0,9)|0,x:num(q.x,0,64),y:num(q.y,0,64),a:num(q.a,-1e6,1e6),s:num(q.s,-2,2),z:num(q.z,0,1),w:num(q.w,0,9)|0,hp:num(q.hp,0,100),sn:num(q.sn,0,1e9)|0,fr:num(q.fr,0,1e4)|0,dd:num(q.dd,0,1e4)|0,kb:typeof q.kb==='string'?q.kb.slice(0,8):null,g:null};
  if(q.g&&typeof q.g==='object')p.g={n:num(q.g.n,0,1e9)|0,x:num(q.g.x,0,64),y:num(q.g.y,0,64),vx:num(q.g.vx,-20,20),vy:num(q.g.vy,-20,20)};
  me.p=p;const s=JSON.stringify({t:'s',id,p});for(const [k,v] of room)if(k!==id&&v.ws.readyState===1)v.ws.send(s)});
 ws.on('close',()=>{room.delete(id);if(!room.size)rooms.delete(key);const s=JSON.stringify({t:'l',id});for(const v of room.values())if(v.ws.readyState===1)v.ws.send(s)});
 ws.on('error',()=>{});
});
setInterval(()=>wss.clients.forEach(c=>c.ping()),25000);
srv.listen(process.env.PORT||3000,()=>console.log('PERIMETR on port '+(process.env.PORT||3000)));
