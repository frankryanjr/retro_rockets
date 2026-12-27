import assert from "node:assert/strict";
import {newFlight,step,seeded,height,legged} from "../supabase/functions/retro-rockets/physics.mjs";
import {verifySubmission,verifyFlight} from "../supabase/functions/retro-rockets/verify.mjs";
const dt=1/60;
function pack(trace){const buffer=Buffer.alloc(trace.length*9);trace.forEach(([dt,mask],i)=>{buffer.writeDoubleLE(dt,i*9);buffer[i*9+8]=mask});return buffer.toString("base64")}
function play(seed,params,version=2){
  const [approach,speed,altitude]=params;
  const s=newFlight("booster","cadet","tower","",seeded(seed),version),trace=[];
  while(s.state==="fly" && s.t<70){
    const dx=270-s.x,dy=height(s),targetVX=Math.abs(dx)<approach?dx*.16:Math.sign(dx)*speed;
    const targetAngle=Math.max(-.37,Math.min(.37,(targetVX-s.vx)*.045));
    const maskTurn=s.a<targetAngle-.018?2:s.a>targetAngle+.018?1:0;
    const targetVY=Math.max(6,Math.min(25,dy/altitude));
    const throttle=s.vy>targetVY || dy<25&&s.vy>8;
    const mask=maskTurn|(throttle?4:0);
    trace.push([dt,mask]);
    step(s,{left:!!(mask&1),right:!!(mask&2),thrust:!!(mask&4),half:false},dt);
  }
  return {s,trace,seed};
}
let winner;
for(let seed=1;seed<15&&!winner;seed++)for(const approach of [45,80,120])for(const speed of [16,20,24,28,32])for(const altitude of [3,5,7,9]){
  const r=play(seed,[approach,speed,altitude]);
  if(r.s.state==="caught"){winner=r;break}
}
assert.ok(winner,"Expected at least one successful deterministic tower landing");
const flight={version:2,seed:winner.seed,mission:"tower",craft:"booster",level:"cadet",option:"",trace:pack(winner.trace)};
const verified=verifySubmission({kind:"mission",flight,score:999999,skin:"90s"});
assert.equal(verified.record.score,winner.s.score);
assert.equal(verified.record.flight.state,"caught");
assert.equal(verified.record.flight.elapsed,winner.s.t);
assert.throws(()=>verifyFlight({...flight,version:3}));
let legacy;
for(let seed=1;seed<15&&!legacy;seed++)for(const approach of [45,80,120])for(const speed of [16,20,24,28,32])for(const altitude of [3,5,7,9]){const r=play(seed,[approach,speed,altitude],1);if(r.s.state==="caught"){legacy=r;break}}
assert.ok(legacy);const legacyProof={...flight,version:1,seed:legacy.seed,trace:pack(legacy.trace)};assert.equal(verifyFlight(legacyProof).score,legacy.s.score);
console.log("Legacy proof and new fuel-rate proof both verified; timestamps are server-computed.");
assert.ok(verified.record.flight.path.length>0);
assert.throws(()=>verifySubmission({kind:"mission",flight:{...flight,trace:flight.trace.slice(0,12)}}));
assert.throws(()=>verifySubmission({kind:"mission",flight:{...flight,seed:0}}));
assert.throws(()=>verifySubmission({kind:"career",flights:[flight]}));
const buf=Buffer.from(flight.trace,"base64");buf.writeDoubleLE(10,0);
assert.throws(()=>verifyFlight({...flight,trace:buf.toString("base64")}));
console.log("Deterministic tower landing verified:",verified.record.score,"points;",winner.trace.length,"steps; invalid proofs rejected; skin and claimed score ignored.");
if(process.argv.includes("--fixture"))console.log(JSON.stringify({flight,score:verified.record.score}));
