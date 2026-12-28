const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const memory=new Map(),box={store:{get:k=>memory.get(k),set:(k,v)=>memory.set(k,v)}};vm.createContext(box);vm.runInContext(fs.readFileSync(require.resolve('../dist/flight-log.js'),'utf8')+'\nthis.log=PilotLog;',box);const P=box.log;
assert.equal(P.patches.length,61);assert.equal(new Set(P.patches.map(p=>p.id)).size,61);
for(const p of P.patches){
 assert(P.categories.includes(p.group));assert(['bronze','silver','gold','platinum'].includes(p.rarity));
 for(const skin of ['50s','80s','90s']){const raw=fs.readFileSync(path.join(__dirname,'../dist/patches',skin,p.id+'.png'));assert.equal(raw.readUInt32BE(16),skin==='90s'?48:192);}
}
const name='VETERAN',land=(mission,craft='booster',level='pilot',args={})=>P.landing(name,{mission,craft,level,caught:true,stars:3,fuel:.4,seconds:20,score:1000,option:mission==='sea'?'stormy':'small',solo:true,guidesOff:true,ghostOff:true,contactSpeed:.3,contactOffset:.05,safeSeconds:6,...args});
land('tower','booster','pilot',{caught:false});land('tower');
for(const m of P.missions)for(const craft of ['booster','ship'])land(m,craft);
for(let i=0;i<5;i++)P.career(name,{complete:true,lives:i===0?3:1,level:i===0?'cadet':'pilot',score:9000,seconds:220,starsAll:true});
for(let i=1;i<=10;i++)P.ascent(name,{docked:true,leg:i,delivered:10,impacts:0,seconds:100,score:i*1000,level:'pilot',cleanStreak:i,wellsEscaped:3,twinDodges:1,riftCount:1,laserMax:3,fieldMax:5});
// Over 100 counted successful attempts, with one hour / ten hour thresholds.
for(let i=0;i<100;i++)land('tower','booster','pilot',{seconds:360});
const l=P.read(name),u=P.unlocked(l);const missing=P.patches.filter(p=>!u.has(p.id)).map(p=>p.id);
assert.deepEqual([...missing],['fumes','school-graduate']);land('tower','booster','pilot',{fuel:.04});
assert.equal(P.unlocked(P.read(name)).size,60);
for(let i=0;i<7;i++)P.schoolLesson(name,i);assert.equal(P.unlocked(P.read(name)).size,61);
assert.equal(P.rank(P.read(name)),'FLIGHT DIRECTOR');
assert.equal(P.unlocked(P.read('NEW')).size,0);
P.importHistory('LEGACY',[{mission:'moon',level:'pilot',stars:3,craft:'booster',option:'small'}]);const legacy=P.read('LEGACY');assert.equal(legacy.landings,0);assert(P.unlocked(legacy).has('small-step'));assert(!P.unlocked(legacy).has('feather'));assert(!P.unlocked(legacy).has('clock'));
P.ascent('FAILED',{docked:false,leg:3,delivered:5,impacts:3,seconds:30,score:2500,level:'pilot',laserMax:2,fieldMax:4,wellsEscaped:1});const fail=P.unlocked(P.read('FAILED'));assert(fail.has('gravity-defier'));assert(!fail.has('courier'));assert(!fail.has('laser-ace'));assert(!fail.has('force-nature'));
assert.equal(P.read('FAILED').landings,0);
console.log('All 61 achievement unlocks, 183 correctly sized badge files, all rarity groups, historical evidence and threshold negatives verified.');
