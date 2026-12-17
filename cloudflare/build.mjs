import '../pack.mjs'
import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
const sql=fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort()
 .flatMap(n=>read('drizzle/'+n).split('--> statement-breakpoint')).map(s=>s.trim()).filter(Boolean)
if(!sql.every(s=>/^CREATE (TABLE|INDEX) /.test(s)))throw Error('Review new migrations before building')
const schema=sql.map(s=>s.replace(/^CREATE (TABLE|INDEX) /,'CREATE $1 IF NOT EXISTS '))
const tables=sql.map(s=>s.match(/^CREATE TABLE (\w+)/)?.[1]).filter(Boolean)
const game=read('worker/index.js').replace('export default {async fetch(req,env,ctx)', 'const game63={async fetch(req,env,ctx)')
 .replace("const shareURL='https://x-gacha.mattya189.chatgpt.site/';","const shareURL=location.origin+'/';")
 .replace('if(ctx?.waitUntil)ctx.waitUntil(titleDrain63(db,blocked,[]).catch(()=>{}))','')
 .replace(/if\(ctx\?\.waitUntil\)ctx.waitUntil\(titleDrain63\(db,blocked,settled.items[^\n]+/,'')
 .replace('ORDER BY due LIMIT 4','ORDER BY due LIMIT 2')
 .replace("xSettings:()=>dialog('演出・保存',","xSettings:()=>dialog('演出・保存','<p><a style=color:inherit href=/transfer>旧サイトから引き継ぐ</a></p>'+")
if(!game.includes('const game63=')||game.includes('ctx.waitUntil(titleDrain63'))throw Error('Check Worker adapter')
const transfer=read('cloudflare/transfer.html')
fs.writeFileSync('worker/cloudflare.mjs',game+'\nconst cfSchema='+JSON.stringify(schema)+',cfTables='+JSON.stringify(tables)+',cfTransfer='+JSON.stringify(transfer)+';\n'+read('cloudflare/target.mjs'))
// The source adapter is a separate artifact. Never deploy it to the destination.
fs.writeFileSync('worker/source.mjs',read('worker/index.js').replace('export default {async fetch(req,env,ctx)','const oldGame63={async fetch(req,env,ctx)')+'\nconst cfTables='+JSON.stringify(tables)+';\n'+read('cloudflare/source.mjs'))
