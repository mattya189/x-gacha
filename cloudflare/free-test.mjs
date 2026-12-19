import fs from 'node:fs'
const code=fs.readFileSync('worker/free.mjs','utf8')
const schema=JSON.parse(code.split('const cfSchema=')[1].split(',cfTables=')[0])
const fixture=fs.readFileSync('cloudflare/meter.mjs','utf8')
 .split("const ten=await draw")[0]
 .replace('sample=JSON.parse(read(\'accounts.json\'))','sample=[]')
 .replace('../worker/cloudflare.mjs','../worker/free.mjs')
 .replace('import {localDB} from \'../scripts/local-db.mjs\'',fs.readFileSync('scripts/local-db.mjs','utf8').replace("import fs from 'node:fs'","").replace(/ for\(const name.*\n/,' d.exec('+JSON.stringify(schema.join('\n'))+')\n'))
 .replace('await nap(15)','')
 .replace('token=k=>k.repeat(48)',"token=k=>String(k).padStart(48,'0')")
 .replace("const draw=(k,p={},s=200)=>ask(k,'draw',{","const draw=(k,p={},s=200)=>ask(k,'draw',{pack64:true,")
fs.writeFileSync('worker/free-fixture.mjs',fixture+'\n'+fs.readFileSync('cloudflare/free-cases.js','utf8'))
await import('../worker/free-fixture.mjs')
