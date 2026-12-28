const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const Core=require('../dist/ascent-core.js'),html=fs.readFileSync(require.resolve('../dist/index.html'),'utf8'),core=html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const elements=new Map(),memory=new Map(),earned=[],no=()=>{};
const el=id=>{if(!elements.has(id)){const classes=new Set();elements.set(id,{hidden:true,style:{},textContent:'',classList:{toggle:(c,on)=>on?classes.add(c):classes.delete(c),contains:c=>classes.has(c)},focus:no,setAttribute:no})}return elements.get(id)};
let menuVisits=0;
const box=vm.createContext({AscentCore:Core,store:{get:k=>memory.get(k),set:(k,v)=>memory.set(k,v)},$ : el,activeSkin:'50s',pilot:'PRACTICE-1',veh:'ship',lvl:'pilot',tgt:'mars',sea:'stormy',padSize:'small',guides:false,ghostOn:true,career:null,challenge:null,ghost:null,bits:[],close:0,endT:0,exampleActive:false,playing:false,shown:true,flightElapsed:0,paused:false,s:null,showPage:()=>assert.fail('Should never show a separate school page'),showPlay:()=>menuVisits++,mark:()=>'',flightScreen:no,audio:no,release:no,setPause:no,draw:no,hud:no,setThrusterSound:no,recordLog:ids=>earned.push(...ids),chime:no,AsteroidsUI:{leave:no,enterPractice:no}});
vm.runInContext(core+'\n'+fs.readFileSync(require.resolve('../dist/flight-log.js'),'utf8')+'\n'+fs.readFileSync(require.resolve('../dist/flight-school.js'),'utf8')+'\nthis.F=FlightSchool;this.P=PilotLog;this.height=height;',box);
const {F,P}=box,dt=1/60;
F.init();F.show();assert.equal(F.exercise,0);assert(el('thr').classList.contains('schoolCue'));
F.update(dt);assert(el('schoolBriefText').textContent.length<el('schoolLive').textContent.length,'Prompt types out');
function lesson(i,control){
 assert.equal(F.exercise,i,'Automatically moved to next exercise');
 const start=box.s.t;
 for(let j=0;j<90;j++){F.update(dt);F.tick(dt,{})}
 assert.equal(box.s.t,start,'Wait for first input');
 assert.equal(el('schoolBriefText').textContent,el('schoolLive').textContent,'Full prompt visible');
 for(let j=0;j<60*60&&!F.passed;j++){F.update(dt);F.tick(dt,control(box.s,j*dt))}
 assert(F.passed,'Exercise '+(i+1)+': '+el('schoolLive').textContent);
 assert.equal(box.s.fuel,box.s.tank);
 assert(P.read(box.pilot).schoolLessons.includes(i));
 assert(el('schoolResult').hidden,'No result screen between exercises');
 for(let j=0;j<90&&F.exercise===i;j++)F.update(dt);
 assert.equal(F.exercise,i+1);
 assert.equal(menuVisits,0,'No menu visit between exercises');
}
lesson(0,()=>({thrust:true}));
lesson(1,(s,t)=>t<1.38?{left:true,half:true}:{}); // half-power turn then auto-level
lesson(2,(s,t)=>({thrust:t===0||s.vy>12}));
lesson(3,(s,t)=>({thrust:t===0||s.vy>12}));
lesson(4,(s,t)=>({thrust:t===0||s.vy>14}));
lesson(5,(s,t)=>({thrust:t===0||s.vy>-10}));
assert.equal(F.exercise,6);
assert(!el('schoolSteerCue').hidden);
const f=F.ascentState();
for(let j=0;j<60*45&&!F.passed;j++){
 const i={};
 if(f.cleared===0){i.left=f.x>90&&j<55;}
 else if(f.pickups.length){const p=f.pickups[0];i.left=p.x<f.x-9;i.right=p.x>f.x+9;}
 if(f.fieldCharge)Core.activatePower(f);
 Core.step(f,i,dt);f.fuel=100;F.ascentTick(f);F.update(dt);
}
assert(F.passed,el('schoolLive').textContent);
for(let j=0;j<90;j++)F.update(dt);
assert.equal(el('schoolResultTitle').textContent,'FLIGHT SCHOOL COMPLETE');
assert.equal(el('schoolResult').hidden,false);
assert.equal(P.read(box.pilot).schoolLessons.length,7);
assert.deepEqual(earned,['school-graduate']);
assert(P.unlocked(P.read(box.pilot)).has('school-graduate'));
assert.equal(P.read(box.pilot).flights,0);assert.equal(P.read(box.pilot).landings,0);assert.equal(P.read(box.pilot).seconds,0);assert.equal(P.read(box.pilot).cargo,0);
assert.equal(P.read('OTHER').schoolLessons.length,0);
F.exit();
assert.equal(F.active,false);assert.equal(box.veh,'ship');assert.equal(box.lvl,'pilot');assert.equal(box.tgt,'mars');assert.equal(box.guides,false);assert.equal(box.ghostOn,true);
assert(!el('thr').classList.contains('schoolCue'));
F.show();assert.equal(F.exercise,0,'Graduate can replay');
F.exit();box.pilot='OTHER';P.schoolLesson('OTHER',0);F.show();assert.equal(F.exercise,1,'Resume first unfinished exercise');
F.exit();
F.action('start',6);const crash=F.ascentState();crash.impacts=1;F.ascentTick(crash);
assert.equal(el('schoolRetryActions').hidden,false,'Inline retry');
assert.equal(el('schoolResult').hidden,true);
el('schoolAgain').onclick();assert.equal(F.exercise,6);assert.equal(el('schoolRetryActions').hidden,true);F.exit();
assert(/if\(FlightSchool.active\)\{FlightSchool.tick/.test(html));assert(html.indexOf('if(FlightSchool.active){FlightSchool.tick')<html.indexOf('RR.capture(dt,input)'));
assert.equal(P.schoolLesson(box.pilot,7).length,0);
console.log('Continuous flight school passed all seven guided exercises: typed instructions, cues, automatic progression, inline retry, resume, graduate replay, unlimited fuel, pilot isolation, no score or flight-stat pollution, and preference restoration.');
