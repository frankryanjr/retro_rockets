const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),Core=require("../dist/ascent-core.js");
const data=new Map([["TEST-rr-ascent-distance-v1-cadet","1250"]]),elements=new Map();let flight;const canvasEvents={};
function element(id){if(!elements.has(id))elements.set(id,{textContent:"",hidden:true,children:[],style:{},classList:{toggle(){},add(){},remove(){}},setAttribute(){}});return elements.get(id)}
const box={AscentCore:Core,AscentArt:{paint(c,s){flight=s}},lvl:"cadet",activeSkin:"90s",scoreKey:k=>"TEST-"+k,store:{get:k=>data.get(k),set:(k,v)=>data.set(k,String(v))},$:element,document:{activeElement:{blur(){}},documentElement:{classList:{add(){},remove(){}}},querySelectorAll:()=>[]},cv:{addEventListener:(type,fn)=>canvasEvents[type]=fn,getBoundingClientRect:()=>({left:100,width:400}),setPointerCapture(){}},example:{},demoControl:element("demoControl"),playing:false,shown:false,paused:false,muted:true,gain:null,release(){box.ui?.resetControls()},setPause(on){box.paused=on;box.ui?.resetControls()},audio(){},beep(){},explode(){},home(){}};
vm.createContext(box);vm.runInContext(fs.readFileSync(require.resolve("../dist/ascent-ui.js"),"utf8")+"\nthis.ui=AsteroidsUI;",box);
const html=fs.readFileSync(require.resolve("../dist/index.html"),"utf8");
const shared=html.match(/function setThrusterSound\(burn\)\{[^}]+\}/)[0];
vm.runInContext(shared,box);
box.ui.init();box.ui.enter();box.ui.start();
assert.equal(flight.bestGhost.km,1250);assert.equal(flight.bestGhost.x,undefined,"legacy pose is unknown; renderer centres it");
flight.phase="space";flight.km=1260;flight.x=92;flight.tilt=-12;flight.fieldCharge=1;flight.nextWave=Infinity;
box.ui.tick(0,0,{});assert.equal(element("ascentPowerStatus").textContent,"FIELD READY");assert(!element("ascentPower").disabled);assert(!element("ascentPower").hidden);
function pointer(type,x,id=1){canvasEvents[type]({type,clientX:x,pointerId:id,button:0,preventDefault(){}})}
function runInput(time,input={}){for(let i=0;i<Math.round(time*60);i++)box.ui.tick(1/60,1/60,input)}
// Short taps work even when pointer down/up occur before the next frame.
flight.x=200;flight.vx=0;const fuel=flight.fuel;
pointer("pointerdown",140);pointer("pointerup",140);pointer("lostpointercapture",140);runInput(.3);
assert(flight.x<185&&flight.fuel<fuel);assert.equal(flight.fieldCharge,1);
flight.x=200;flight.vx=0;pointer("pointerdown",460);runInput(.5);pointer("pointerup",460);
assert(flight.x>275&&flight.fieldCharge===1);
flight.x=200;flight.vx=0;pointer("pointerdown",140);pointer("pointercancel",140);runInput(.3);assert.equal(flight.x,200);
pointer("pointerdown",140);box.ui.resetControls();runInput(.3);assert.equal(flight.x,200);
flight.vx=0;runInput(.2,{right:true});assert(flight.x>200);
box.paused=true;assert.equal(box.ui.usePowerup(),false);box.paused=false;
element("ascentPower").onclick();assert.equal(flight.fieldTime,5);assert.equal(element("ascentPowerStatus").textContent,"FIELD ACTIVE · 5s");assert(element("ascentPower").disabled);
assert.equal(box.ui.usePowerup(),false);
flight.x=92;flight.tilt=-12;flight.vx=0;flight.km=1260;
flight.fieldTime=0;flight.shield=0;flight.invuln=0;flight.hazards=[{kind:"rock",x:flight.x,y:flight.y,r:30,vx:0,vy:0,age:0}];box.ui.tick(1/60,1/60,{});
assert.equal(flight.phase,"crash");assert.equal(data.get("TEST-rr-ascent-distance-v1-cadet"),"1260");assert.equal(JSON.parse(data.get("TEST-rr-ascent-ghost-v1-cadet")).x,92);
box.ui.start();assert.equal(flight.bestGhost.km,1260);assert.equal(flight.bestGhost.x,92);assert(flight.bestGhost.tilt<0);assert(element("ascentPower").disabled);
box.lvl="pilot";box.ui.start();assert.equal(flight.bestGhost,null);
console.log("UI: legacy best migration, touch steering, button activation/status, new record pose persistence, relaunch and difficulty isolation passed.");

// Exercise the event routing with the same Web Audio envelopes used in flight.
const voices=[];
const param=()=>({setValueAtTime(v){this.start=v},linearRampToValueAtTime(v){this.peak=Math.max(this.peak||0,v)},exponentialRampToValueAtTime(v){this.end=v}});
box.masterGain={};
box.ac={currentTime:0,createGain:()=>({gain:param(),connect(dest){assert.equal(dest,box.masterGain)}}),
  createOscillator(){
    const osc={frequency:param(),connect(n){this.volume=n.gain},start(t){this.on=t},stop(t){this.off=t}};
    voices.push(osc);return osc;
  }};
let locks=0;
box.dockSound=()=>locks++;
const frame=(elapsed=1/60)=>box.ui.tick(elapsed,elapsed,{});
function hit(){flight.hazards.push({kind:"rock",x:flight.x,y:flight.y,r:30,vx:0,vy:0,age:0});frame()}
function collect(kind){flight.pickups.push({kind,x:flight.x,y:flight.y,r:15,vy:0,age:0});frame()}
flight.phase="space";flight.nextWave=Infinity;flight.km=4800;
collect("fuel");assert.equal(voices.length,0);
box.muted=false;collect("field");
assert.deepEqual(voices.map(o=>o.type),["sine","sine"]);
assert(voices.every(o=>o.frequency.end<=660&&o.volume.peak<.06&&o.off>o.on));
hit();hit(); // no second thud during shield grace
assert.equal(flight.impacts,1);assert.equal(voices.length,4);
assert(voices[2].frequency.end<80&&voices[2].volume.peak>.2);
assert.equal(voices[3].type,"triangle");
collect("shield");assert.equal(flight.shield,3);
assert.equal(flight.cargo,0);assert.equal(flight.score,0);assert.equal(voices.length,6);
collect("cargo");collect("cargo");assert.equal(flight.cargo,2);assert.equal(flight.score,0);
flight.km=4999.99;flight.x=355;flight.fuel=12;frame();
assert.equal(flight.phase,"docking");assert.equal(flight.km,5000);
assert(element("stationReport").hidden);
assert.equal(Core.nextLeg(flight),false);
box.paused=true;frame(.25);assert.equal(flight.dockTime,0);box.paused=false;
for(let i=0;i<11;i++)frame(.25);
assert.equal(flight.x,200);assert(flight.y<280);assert(flight.stationOffset<0&&flight.stationOffset>-5);assert(flight.reverseBurn>0);
for(let i=0;i<16;i++)frame(.25);
assert.equal(locks,1);assert.equal(flight.phase,"docked");assert.equal(flight.y,Core.SHIP_Y+flight.stationOffset);
assert(!element("stationReport").hidden);assert(element("lft").hidden);assert(element("ascentPower").hidden);
assert.equal(element("stationLevel").textContent,"LEVEL 1 COMPLETE · 5,000 KM");
assert.equal(element("stationScore").textContent,"200 PTS");
assert.equal(data.get("TEST-rr-ascent-cargo-v1-pilot"),"200");
assert.equal(element("stationHits").textContent,"1");
assert.equal(element("stationPickups").textContent,"2");
assert.equal(data.get("TEST-rr-ascent-distance-v1-pilot"),"5000");
assert.equal(element("nextLeg").textContent,"LAUNCH LEVEL 2");
element("nextLeg").onclick();element("nextLeg").onclick();
assert.equal(flight.leg,2);assert.equal(flight.phase,"launch");assert.equal(flight.km,5000);
assert.equal(flight.fuel,100);assert.equal(flight.shield,3);assert.equal(flight.fieldCharge,1);
assert.equal(flight.cargo,0);assert.equal(flight.score,200);assert.equal(flight.impacts,0);
assert(element("stationReport").hidden);assert(element("rgt").hidden);assert(!element("ascentPower").hidden);
frame(.25);assert(flight.fuel>95&&flight.fuel<100);
for(let i=0;i<200&&flight.phase==="launch";i++)frame();
assert.equal(flight.phase,"space");assert.equal(flight.km,5100);
assert.equal(flight.fuel,100);assert.equal(flight.level,"pilot");
flight.km=9999.99;flight.cargo=3;
for(let i=0;i<28;i++)frame(.25);
assert.equal(locks,2);assert.equal(element("stationName").textContent,"DEEP SPACE 2");
assert.equal(element("stationLevel").textContent,"LEVEL 2 COMPLETE · 10,000 KM");
assert.equal(element("stationScore").textContent,"500 PTS");
assert.equal(element("stationHits").textContent,"0");assert.equal(element("stationPickups").textContent,"3");
assert.equal(data.get("TEST-rr-ascent-cargo-v1-pilot"),"500");
box.ui.leave();assert(element("nextLeg").hidden);assert(element("ascentPower").hidden);assert(!element("lft").hidden);
console.log("Asteroids: pickup envelopes, mute, impact grace, docking, score persistence and two station visits passed.");

// Exercise the exact shared landing-mission thruster gain function.
box.gain={gain:{value:0}};box.ui.enter();box.ui.start();
flight.phase="space";flight.nextWave=Infinity;box.muted=false;runInput(.15,{left:true});assert.equal(box.gain.gain.value,.5);
runInput(.15,{});assert.equal(box.gain.gain.value,0);
runInput(.15,{right:true});assert.equal(box.gain.gain.value,.5);
box.paused=true;runInput(.15,{right:true});assert.equal(box.gain.gain.value,0);box.paused=false;
box.muted=true;runInput(.15,{right:true});assert.equal(box.gain.gain.value,0);
box.muted=false;flight.fuel=0;runInput(.15,{right:true});assert.equal(box.gain.gain.value,0);
box.ui.leave();assert.equal(box.gain.gain.value,0);
console.log("Shared landing-mission rocket sound follows thrust, fuel, pause and mute.");

// The sole power-up button selects the last collected charge and retains the other.
box.ui.enter();box.ui.start();Object.assign(flight,{phase:"space",leg:4,km:15100,nextWave:Infinity,fieldCharge:1,laserCharge:1,powerNext:"laser"});frame();
assert.equal(element("ascentPowerStatus").textContent,"LASER READY");assert(!element("ascentPower").disabled);
element("ascentPower").onclick();assert.equal(flight.laserTime,5);assert.equal(element("ascentPowerStatus").textContent,"LASER ACTIVE · 5s");assert.equal(flight.fieldCharge,1);assert(element("ascentPower").disabled);
runInput(5.1);assert.equal(element("ascentPowerStatus").textContent,"FIELD READY");assert(!element("ascentPower").disabled);box.ui.leave();
console.log("Laser power-up activation, countdown and banked field selection passed.");

// A pulse sound repeats throughout the charge instead of only at activation.
box.ui.enter();box.ui.start();Object.assign(flight,{phase:"space",leg:4,km:15100,nextWave:Infinity,laserCharge:1});box.muted=false;
const initialVoices=voices.length;assert(box.ui.usePowerup());runInput(.8);assert(voices.length>=initialVoices+8);
const beforePause=voices.length;box.paused=true;runInput(.6);assert.equal(voices.length,beforePause);box.paused=false;
box.muted=true;runInput(.6);assert.equal(voices.length,beforePause);
box.muted=false;runInput(4);assert.equal(flight.laserTime,0);const after=voices.length;runInput(.5);assert.equal(voices.length,after);
assert(html.includes("@keyframes ascentChargePulse")&&html.includes("prefers-reduced-motion:reduce"));box.ui.leave();
console.log("Repeated laser pulses obey pause and mute, cease at expiry, and charged-button animation is present.");

// The filament event has a dedicated gentle jump sound and no impact thud.
box.ui.enter();box.ui.start();Object.assign(flight,{leg:5,km:20100,phase:"space",nextWave:Infinity,x:200,shield:1,cargo:3});box.muted=false;
const beforeRift=voices.length;flight.hazards=[{kind:"rift",x:200,y:flight.y,r:54,phase:0,age:0,vx:0,vy:0}];frame();
assert.equal(flight.riftCount,1);assert.equal(flight.shield,1);assert.equal(flight.cargo,3);assert.equal(voices.length,beforeRift+2);assert.equal(flight.impacts,0);box.ui.leave();
console.log("Rift event uses a dedicated sound without damage or cargo loss.");
