import http from 'node:http';
import app from '../worker/index.js';
import {localDB} from './local-db.mjs';
const DB=localDB(),port=process.argv.indexOf('--port');
http.createServer(async(req,res)=>{
 try{
 if(req.url==='/phone-qa'){res.setHeader('Content-Type','text/html');return res.end('<body style="background:#444;margin:10px"><iframe src="/" width="375" height="667" style="border:0"></iframe></body>')}
 const body=[];for await(const part of req)body.push(part);
 const r=await app.fetch(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:body.length?Buffer.concat(body):undefined}),{DB},{waitUntil:p=>p.catch(console.error)});
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(new Uint8Array(await r.arrayBuffer()))
 }catch(e){console.error(e);res.writeHead(500);res.end('Error')}
}).listen(Number(port>0?process.argv[port+1]:process.env.PORT||5173),'0.0.0.0');
