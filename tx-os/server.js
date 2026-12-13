const http=require("http"),fs=require("fs"),os=require("os"),path=require("path"),crypto=require("crypto");
const PORT=8080, keyFile=path.join(__dirname,"pin.txt");
let key; try{key=fs.readFileSync(keyFile,"utf8").trim()}catch{key=crypto.randomBytes(6).toString("hex");fs.writeFileSync(keyFile,key)}
const erlaubt=["up","down","left","right","ok","back","home","play","gross","such","text"];
let queue=[], tippt=false;
const page=(res,f)=>{res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});res.end(fs.readFileSync(path.join(__dirname,f)))};
http.createServer((req,res)=>{
  const u=new URL(req.url,"http://x");
  const lokal=/(^|:)127\.0\.0\.1$|^::1$/.test(req.socket.remoteAddress);
  if(u.pathname==="/") return page(res,"tv.html");
  if(u.pathname==="/remote") return page(res,"remote.html");
  if(u.pathname==="/cmd"&&req.method==="POST"){
    const c=u.searchParams.get("c");
    if(u.searchParams.get("k")!==key||!erlaubt.includes(c)){res.writeHead(403);return res.end()}
    queue.push({c:c==="such"||c==="text"?c+":"+(u.searchParams.get("t")||"").slice(0,200):c,t:Date.now()});queue=queue.slice(-20);res.writeHead(204);return res.end();
  }
  if(u.pathname==="/tipp"&&lokal&&req.method==="POST"){tippt=u.searchParams.get("an")==="1";res.writeHead(204);return res.end()}
  if(u.pathname==="/status"&&u.searchParams.get("k")===key){res.writeHead(200,{"Content-Type":"application/json"});return res.end(JSON.stringify({tippt}))}
  if(u.pathname==="/poll"&&lokal){
    const neu=queue.filter(x=>Date.now()-x.t<3000).map(x=>x.c);queue=[];
    res.writeHead(200,{"Content-Type":"application/json"});return res.end(JSON.stringify(neu));
  }
  res.writeHead(404);res.end();
}).listen(PORT,()=>{
  console.log(`\nTX OS läuft!\nAm Mac öffnen:  http://localhost:${PORT}`);
  Object.values(os.networkInterfaces()).flat().filter(i=>i.family==="IPv4"&&!i.internal)
    .forEach(i=>console.log(`Am Handy öffnen: http://${i.address}:${PORT}/remote?k=${key}`));
});
