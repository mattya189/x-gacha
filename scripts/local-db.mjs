import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
export function localDB(){
 const d=new DatabaseSync(':memory:');
 for(const name of fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())d.exec(fs.readFileSync('drizzle/'+name,'utf8'))
 return {prepare(q){let vals=[];const st=d.prepare(q);return {bind(...a){vals=a;return this},run(){return {meta:st.run(...vals)}},first(){return st.get(...vals)||null},all(){return {results:st.all(...vals)}}}},
 batch(items){d.exec('BEGIN');try{let out=items.map(s=>s.run());d.exec('COMMIT');return out}catch(e){d.exec('ROLLBACK');throw e}}}
}
