import {newFlight,step,seeded,legged,height} from "./physics.mjs";
const CAREER=[["tower",""],["sea","choppy"],["moon","large"],["mars","large"],["station",""],["asteroid","large"]];
const OPTIONS={tower:[""],sea:["calm","choppy","stormy"],moon:["large","small"],mars:["large","small"],station:[""],asteroid:["large","small"]};
const MAX_STEPS=72000, MAX_FRAMES=6000, MAX_TOTAL_STEPS=240000, VERSIONS=[1,2];
function must(ok){if(!ok)throw new Error("Invalid flight proof")}
function sample(s){return [Math.round(s.x),Math.round(s.y),+s.a.toFixed(2),+(s.legs||0).toFixed(2),s.burn]}
export function verifyFlight(p, budget={steps:0}){
  must(p && VERSIONS.includes(p.version) && Number.isInteger(p.seed) && p.seed>=1 && p.seed<=1e9 &&
       Object.hasOwn(OPTIONS,p.mission) && OPTIONS[p.mission].includes(p.option) &&
       ["booster","ship"].includes(p.craft) && ["cadet","pilot"].includes(p.level));
  must(typeof p.trace==="string" && p.trace.length>=12 && p.trace.length<=MAX_STEPS*12 && p.trace.length%12===0 && /^[A-Za-z0-9+/]+$/.test(p.trace));
  const raw=atob(p.trace),n=raw.length/9;
  must(Number.isInteger(n)&&n>0&&n<=MAX_STEPS);
  budget.steps+=n;must(budget.steps<=MAX_TOTAL_STEPS);
  const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),data=new DataView(bytes.buffer);
  const s=newFlight(p.craft,p.level,p.mission,p.option,seeded(p.seed),p.version);
  const path=[[Math.round(s.x),Math.round(s.y),+s.a.toFixed(2),0,0]];
  for(let i=0;i<n;i++){
    must(s.state==="fly");
    const dt=data.getFloat64(i*9,true),mask=data.getUint8(i*9+8);
    must(Number.isFinite(dt)&&dt>=0&&dt<=.033&&mask<=15);
    step(s,{left:!!(mask&1),right:!!(mask&2),thrust:!!(mask&4),half:!!(mask&8)},dt);
    must(s.t<599.9 && Number.isFinite(s.x) && Number.isFinite(s.y));
    while(path.length<=s.t*10&&path.length<MAX_FRAMES)path.push(sample(s));
    if(legged(s)&&s.state==="fly")s.legs=Math.max(0,Math.min(1,(s.legs||0)+(height(s)<80?3:-3)*dt));
  }
  must(s.state==="caught"||s.state==="crash");
  const score=s.state==="caught"?s.score:0;
  must(Number.isSafeInteger(score)&&score>=0&&score<=4000);
  return {version:2,seed:p.seed,score,mission:p.mission,craft:p.craft,level:p.level,option:p.option,state:s.state,elapsed:s.t,path};
}
export function verifySubmission(data){
  const budget={steps:0};
  if(data.kind==="mission"){
    const flight=verifyFlight(data.flight,budget);
    must(flight.state==="caught"&&flight.score>0);
    return {mission:flight.mission,record:{score:flight.score,level:flight.level,craft:flight.craft,flight}};
  }
  must(data.kind==="career" && Array.isArray(data.flights)&&data.flights.length<=8&&data.flights.length>0);
  const flights=[];
  let stage=0,lives=3,score=0,elapsed=0,level,craft;
  for(const proof of data.flights){
    must(stage<CAREER.length&&lives>0);
    const flight=verifyFlight(proof,budget),[m,o]=CAREER[stage];
    if(!flights.length){level=flight.level;craft=flight.craft}
    must(flight.mission===m&&flight.option===o&&flight.level===level&&flight.craft===craft);
    flights.push({...flight,stage});elapsed+=flight.elapsed;
    if(flight.state==="caught"){score+=flight.score;stage++}else lives--;
  }
  must(stage===CAREER.length||lives===0);
  if(stage===CAREER.length)score+=lives*500;
  must(Number.isSafeInteger(score)&&score>0&&score<=30000);
  return {mission:"career",record:{score,level,craft,flights,missions:stage,elapsed}};
}
