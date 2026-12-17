import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8');
// One immutable quartet per stage. The numeric seed is derived from the handle.
const stages=JSON.parse(read('story.json'));
if(stages.length!==500||stages.some(row=>row.length!==4))throw Error('Story must have 500 teams of four');
const cast=Function(read('engine.js')+';return checkCast')()(stages.flat());
const core=read('engine.js');
const page=read('game.html').replace('/*style*/',()=>read('style.css')+read('revamp.css')).replace('/*code*/',()=> 'const storyCast='+JSON.stringify(cast).replaceAll('<','\\u003c')+';\nconst pool='+read('accounts.json')+';\n'+core+'\nconst legacy60=(()=>{'+read('legacy60.js')+';return {arenaCard,createBattle,advance,rarePower}})();\n'+read('battle-fx.js')+'\n'+read('ui.js'));
let source='const CAST='+JSON.stringify(cast)+';\nconst SAMPLE='+read('accounts.json')+';\n'+core+'\n'+read('social.js')+'\n'+read('service.js')+'\n'+read('online.mjs')+'\n'+read('server.mjs')+'\nconst PAGE='+JSON.stringify(page)+';\nconst ART="'+fs.readFileSync('art.webp').toString('base64')+'";\nconst LICENSE='+JSON.stringify(read('LICENSE'))+';';
fs.mkdirSync('worker',{recursive:true});
fs.writeFileSync('worker/index.js',source);
