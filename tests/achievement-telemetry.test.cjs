const assert=require('node:assert/strict'),A=require('../dist/ascent-core.js');
const dt=1/60,idle={},run=(s,i,t)=>{for(let f=0;f<Math.round(t*60);f++)A.step(s,i,dt)};
const isolated=(leg=4)=>{const s=A.create();s.phase='space';s.leg=leg;s.km=(leg-1)*5000+100;s.x=200;s.nextWave=Infinity;return s};
const rock=(x,y)=>({kind:'rock',x,y,r:15,vx:0,vy:0,phase:0,age:0});
let q=isolated();q.fieldCharge=1;q.hazards=Array.from({length:5},(_,i)=>rock(40+i*70,200));assert(A.activateField(q));assert.equal(q.fieldMax,5);run(q,idle,5.1);q.fieldCharge=1;q.hazards=[rock(120,250),rock(200,250)];assert(A.activateField(q));assert.equal(q.fieldUseHits,2);assert.equal(q.fieldMax,5);
q=isolated();q.laserCharge=1;assert(A.activateLaser(q));q.hazards=[rock(200,100),rock(200,175),rock(200,250)];A.step(q,idle,dt);assert.equal(q.laserMax,3);run(q,idle,5.1);q.laserCharge=1;assert(A.activateLaser(q));q.hazards=[rock(200,150)];A.step(q,idle,dt);assert.equal(q.laserUseHits,1);assert.equal(q.laserMax,3);
q=isolated(2);q.hazards=[{...rock(235,q.y),kind:'wormhole',r:27}];run(q,{left:true},.8);assert.equal(q.wellsEscaped,1);run(q,{left:true},.4);assert.equal(q.wellsEscaped,1);
q=isolated(2);q.hazards=[{...rock(q.x,q.y-15),kind:'wormhole',r:27,vy:400}];run(q,idle,1);assert.equal(q.wellsEscaped,0);
function twin(){const q=isolated(3);q.hazards=[{...rock(q.x,150),kind:'ufo',variant:'twin',charge:0,shootState:0}];run(q,idle,.65);assert.equal(q.shots.length,2);return q}
q=twin();run(q,{left:true},.7);run(q,idle,3);assert.equal(q.twinDodges,1);
q=twin();q.fieldCharge=1;assert(A.activateField(q));run(q,idle,3);assert.equal(q.twinDodges,0);
q=isolated(1);for(let leg=1;leg<=3;leg++){q.km=A.destination(q);q.hazards=[];q.shots=[];q.pickups=[];q.scheduled=[];A.step(q,idle,dt);run(q,idle,A.CONTACT_TIME+A.DELIVERY_TIME+.1);assert.equal(q.cleanStreak,leg);assert.equal(q.phase,'docked');if(leg<3){assert(A.nextLeg(q));while(q.phase==='launch')A.step(q,idle,dt);q.nextWave=Infinity}}
console.log('Real physics events: power-up per-charge streaks, unique wormhole escape vs passive transit, twin dodge vs blocking, and 3 docking streak verified.');
