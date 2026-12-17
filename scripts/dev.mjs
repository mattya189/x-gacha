import http from 'node:http';
import app from '../worker/index.js';
const port=process.argv.indexOf('--port');
http.createServer(async (req,res)=>{
try {
const r=await app.fetch(new Request('http://localhost'+req.url));
res.writeHead(r.status,Object.fromEntries(r.headers));res.end(new Uint8Array(await r.arrayBuffer()))
}catch(e){res.writeHead(500);res.end('Error')}
}).listen(Number(port>0?process.argv[port+1]:process.env.PORT||5173),'0.0.0.0');
