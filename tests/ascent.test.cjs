const assert=require("node:assert/strict");const A=require("../dist/ascent-core.js");
const dt=1/60,idle={};
const run=(q,input,seconds)=>{for(let f=0;f<seconds*60;f++)A.step(q,input,dt);return q};
const launch=(level="cadet",seed=1)=>{const q=A.create(level,seed);A.launch(q);while(q.phase==="launch")A.step(q,idle,dt);return q};
function isolated(){const q=A.create();q.phase="space";q.speed=46;q.nextWave=Infinity;q.stageTime=-10;return q}
const rock=(x,y,r=30)=>({kind:"rock",x,y,r,vx:0,vy:0,phase:0,age:0});
let q=A.create("cadet",123);run(q,{thrust:true},1);assert.equal(q.phase,"pad");assert.equal(q.km,0);
A.launch(q);assert.equal(q.phase,"launch");while(q.phase==="launch")A.step(q,idle,dt);
assert.equal(q.phase,"space");assert.equal(q.km,100);assert.equal(q.fuel,100);assert(q.t<3.6);
console.log("Automatic liftoff and staging:",(q.t-1).toFixed(2),"seconds.");
// Only left/right operate in space. One tank, no upward boost or regeneration.
for(const direction of ["left","right"]){
  q=isolated();const startX=q.x;run(q,{[direction]:true},1);
  assert(Math.abs(q.fuel-(100-A.SIDE_FUEL_RATE))<1e-8);
  assert.equal(q.sideBurn,direction==="left"?-1:1);
  assert(direction==="right"?q.x>startX:q.x<startX);
}
q=isolated();const coast=isolated();run(q,{thrust:true},2);run(coast,{},2);
assert.equal(q.km,coast.km);assert.equal(q.y,A.SHIP_Y);assert.equal(q.burn,0);assert.equal(q.fuel,100);
q.fuel=0;const emptyX=q.x;run(q,{right:true},2);
assert.equal(q.x,emptyX);assert.equal(q.fuel,0);assert.equal(q.sideBurn,0);
q.fuel=.025;A.step(q,{left:true},dt);assert(Math.abs(q.fuel)<1e-9);assert(q.sideBurn<0&&q.sideBurn> -1);
A.step(q,{left:true},dt);assert.equal(q.sideBurn,0);
q=isolated();q.fuel=0;
q.pickups=[{kind:"fuel",x:q.x,y:A.SHIP_Y,r:15,vy:0,age:0,collected:false}];A.step(q,idle,dt);assert.equal(q.fuel,40);assert.equal(q.cargo,0);assert.equal(q.score,0);assert(q.pickupCue);
run(q,idle,1);assert.equal(q.fuel,40);
q.shield=1;q.pickups=[{kind:"shield",x:q.x,y:A.SHIP_Y,r:15,vy:0,age:0,collected:false}];A.step(q,idle,dt);assert.equal(q.shield,2);
q.fuel=95;q.shield=3;q.pickups=[{kind:"fuel",x:q.x,y:A.SHIP_Y,r:15,vy:0,age:0,collected:false},{kind:"shield",x:q.x,y:A.SHIP_Y,r:15,vy:0,age:0,collected:false}];A.step(q,idle,dt);assert.equal(q.fuel,100);assert.equal(q.shield,3);
function hit(q){q.hazards=[rock(q.x,A.SHIP_Y)];A.step(q,idle,dt)}
q=isolated();for(let shield=2;shield>=0;shield--){hit(q);assert.equal(q.shield,shield);assert.equal(q.phase,"space");run(q,idle,1)}
hit(q);assert.equal(q.phase,"crash");assert.equal(q.crash,"ASTEROID COLLISION");let km=q.km;A.step(q,{right:true},dt);assert.equal(q.km,km);assert.equal(q.impacts,4);
q=isolated();hit(q);hit(q);assert.equal(q.shield,2);run(q,idle,1);hit(q);assert.equal(q.shield,1);
// The slimmer craft has a narrower collision envelope without shortening it,
// and a fatal impact preserves contact position and momentum for the renderer.
q=isolated();assert.equal(A.CRAFT_WIDTH,.66);
assert(!A.collide(q,{kind:"laser",x:q.x+14,y:q.y,r:5}));
assert(A.collide(q,{kind:"laser",x:q.x+11,y:q.y,r:5}));
assert(A.collide(q,{kind:"laser",x:q.x,y:q.y-36,r:5}));
q.shield=0;q.vx=100;q.hazards=[{...rock(q.x+9,q.y-15,30),vx:-25,vy:360}];A.step(q,idle,dt);
assert.equal(q.phase,"crash");assert(q.crashMotion.vx>0);assert(q.crashMotion.vy>0);assert(q.crashMotion.y<0);
// Hostile UFO telegraphs its aim, then sends non-homing projectiles.
q=isolated();const ufo={...rock(q.x,150,25),kind:"ufo",charge:0,shootState:0};q.hazards=[ufo];A.step(q,idle,dt);
assert.equal(ufo.shootState,1);assert.equal(ufo.aimX,q.x);assert.equal(q.shots.length,0);
run(q,idle,.3);assert.equal(q.shots.length,0);run(q,idle,.35);assert.equal(q.fired,1);assert.equal(q.shots.length,1);
const shot=q.shots[0],vx=shot.vx,vy=shot.vy;run(q,{left:true},.2);assert.equal(shot.vx,vx);assert.equal(shot.vy,vy);assert(q.x<ufo.aimX);assert.equal(q.shield,3);
q=isolated();q.shots=[{kind:"laser",x:q.x,y:q.y,r:5,vx:0,vy:0,age:0}];A.step(q,idle,dt);assert.equal(q.shield,2);
q.shield=0;q.invuln=0;q.shots=[{kind:"laser",x:q.x,y:q.y,r:5,vx:0,vy:0,age:0}];A.step(q,idle,dt);assert.equal(q.crash,"UFO LASER HIT");
// A banked field is activated directly by the dedicated power-up control.
q=isolated();assert.equal(A.activateField(q),false);
q.fieldCharge=1;assert(A.activateField(q));assert.equal(q.fieldCharge,0);assert.equal(q.fieldTime,5);
assert.equal(A.activateField(q),false);
q.fieldCharge=1;assert.equal(A.activateField(q),false);assert.equal(q.fieldCharge,1);
q=A.create();q.fieldCharge=1;assert.equal(A.activateField(q),false);
assert.equal(A.destination(A.create()),5000);
assert.equal(A.destination({baseKm:5000,leg:2}),10000);
q=isolated();q.pickups=[{kind:"field",x:q.x,y:q.y,r:17,vy:0,age:0}];A.step(q,idle,dt);assert.equal(q.fieldCharge,1);assert.equal(q.fieldTime,0);
q.pickups=[{kind:"field",x:q.x,y:q.y,r:17,vy:0,age:0}];A.step(q,idle,dt);assert.equal(q.fieldCharge,1);
q.shield=0;
q.hazards=[{...rock(q.x-100,q.y-200),kind:"rock"},{...rock(q.x+70,q.y-70),kind:"ufo",shootState:1,charge:.01}];
q.shots=[{kind:"laser",x:q.x,y:q.y-50,r:5,vx:0,vy:450,age:0}];
const [a,b]=q.hazards,deflectedShot=q.shots[0];
assert(A.activateField(q));assert(a.repelled&&b.repelled&&deflectedShot.repelled);assert(a.vx<0&&a.vy<0&&b.vx>0&&deflectedShot.vy<0);assert.equal(b.shootState,2);
q.hazards.push(rock(q.x,q.y));A.step(q,idle,dt);assert.equal(q.phase,"space");assert.equal(q.impacts,0);assert(q.hazards.some(o=>o.repelled));
run(q,idle,4.9);assert(q.fieldTime>0&&q.fieldTime<.1);assert.equal(q.hazards.length,0);
run(q,idle,.2);assert.equal(q.fieldTime,0);assert.equal(q.shield,0);hit(q);assert.equal(q.phase,"crash");
assert.equal(A.ghostY(1000,1000),A.SHIP_Y);assert(A.ghostY(980,1000)<A.SHIP_Y);assert(A.ghostY(1020,1000)>A.SHIP_Y);
for(const level of ["cadet","pilot"]){q=launch(level,4);q.invuln=1000;let first=0,seen=new Set();for(let i=0;i<60*30;i++){A.step(q,idle,dt);for(const p of q.pickups)if(p.kind==="field"&&!seen.has(p)){seen.add(p);if(!first)first=q.flightTime;}}assert(first>3&&first<8);assert(seen.size>=2);}
console.log("Personal-best altitude mapping, collectible charge, button activation, 5-second deflection and expiry passed.");
// A gentle start must give every pilot time to react, without allowing idle play.
const idleTimes=[];for(const level of ["cadet","pilot"])for(const x of [70,123,200,245,330])for(let seed=1;seed<=5;seed++){
  q=launch(level,seed);q.x=x;let firstHit=0;for(let f=0;f<45*60&&q.phase==="space";f++){A.step(q,idle,dt);if(q.impacts&&!firstHit)firstHit=q.flightTime;}
  assert(firstHit>=4.4,"initial reaction window");assert(q.flightTime>=9,"gentle start");
  assert.equal(q.phase,"crash",level+" idle at "+x+" seed "+seed);assert(q.impacts>=4);idleTimes.push(q.flightTime);
}
console.log("50 idle runs crashed after",Math.min(...idleTimes).toFixed(1),"-",Math.max(...idleTimes).toFixed(1),"seconds in space.");
// Measure encounter density and speed over time (immune test pilots only).
for(const level of ["cadet","pilot"]){
  const buckets=Array.from({length:4},()=>({count:0,speed:0}));
  for(let seed=1;seed<=12;seed++){
    q=launch(level,seed);q.invuln=1000;
    const seen=new Set();
    for(let f=0;f<40*60;f++){
      A.step(q,idle,dt);
      for(const o of q.hazards)if(!seen.has(o)){
        seen.add(o);const b=buckets[Math.min(3,Math.floor(q.flightTime/10))];
        b.count++;b.speed+=o.vy;
        if(q.flightTime<5)assert.equal(o.kind,"rock");
        if(q.flightTime<20)assert.notEqual(o.kind,"ufo");
      }
      if(q.flightTime<4.4)assert.equal(q.impacts,0);
    }
    assert(q.fired>0);
  }
  for(let i=1;i<buckets.length;i++){
    assert(buckets[i].count>=buckets[i-1].count*.9,level+" increasing traffic");
    assert(buckets[i].speed/buckets[i].count>buckets[i-1].speed/buckets[i-1].count,level+" increasing average speed");
  }
  console.log(level,"objects per ten seconds:",buckets.map(b=>(b.count/12).toFixed(1)).join(" → "));
}
// Deterministic look-ahead test pilot: forecast hazard paths, dodge, collect pickups.
// Calibration only, not part of the game.
function policy(s){
  const dangers=s.hazards.concat(s.shots);
  let goal=s.x,best=-Infinity;
  for(let x=28;x<=374;x+=8){
    let merit=-Math.abs(x-s.x)*.04;
    const dist=Math.abs(x-s.x);
    for(let t=.12;t<=1.05;t+=.13){
      const frac=Math.min(1,t*245/(dist||1)),px=s.x+(x-s.x)*frac+s.vx*.075*(1-frac);
      for(const o of dangers){
        const ox=Math.max(o.r+2,Math.min(400-o.r-2,o.x+(o.vx||0)*t)),oy=o.y+(o.vy||0)*t;
        const gap=Math.hypot((px-ox),Math.max(0,Math.abs(490-oy)-25))-o.r-12;
        if(gap<22)merit-=(22-gap)*(.7+(1.05-t)*.4);
      }
    }
    for(const p of s.pickups){
      const t=(490-p.y)/p.vy;
      if(t>=0&&t<1.6){
        const importance=p.kind==="cargo"?1.1:p.kind==="shield"?(s.shield<3?1:0):p.kind==="fuel"?(s.fuel<85?1:0):0.7;
        merit+=importance*20*Math.max(0,1-Math.abs(x-p.x)/50);
      }
    }
    for(const o of s.hazards)if(o.kind==="ufo"&&o.shootState===1&&Math.abs(x-o.aimX)<35)merit-=12;
    if(merit>best){best=merit;goal=x}
  }
  const err=goal-s.x-s.vx*.08;return {left:err<-6,right:err>6};
}
const kinds=new Set(),sizes=[],speeds=[],firstShots=[],distances={cadet:[],pilot:[]};let pickups=0;
for(const level of ["cadet","pilot"])for(let seed=1;seed<=8;seed++){
  q=launch(level,seed);let seen=new Set(),firstShot=0;
  for(let f=0;f<35*60&&q.phase==="space";f++){
    A.step(q,policy(q),dt);
    if(q.fired&&!firstShot)firstShot=q.flightTime;
    for(const o of q.hazards)if(!seen.has(o)){seen.add(o);kinds.add(o.kind);if(o.kind==="rock"){sizes.push(o.r);speeds.push(o.vy)}}
  }
  if(firstShot)firstShots.push(firstShot);pickups+=q.cargo;distances[level].push(q.flightTime);
  assert(q.flightTime>18,"active dodging should outlast stationary play");
  console.log(level,seed,Math.floor(q.km)+" km",q.flightTime.toFixed(1)+"s",q.crash||"survived");
}
assert(kinds.has("rock")&&kinds.has("junk")&&kinds.has("ufo"));
assert(Math.min(...sizes)<13&&Math.max(...sizes)>42);
assert(Math.max(...speeds)>Math.min(...speeds)*2.5);
assert(firstShots.length>=12&&Math.min(...firstShots)>20&&Math.max(...firstShots)<28);
assert(pickups>0);
assert(distances.cadet.filter(t=>t>=30).length>=4);
assert(distances.pilot.filter(t=>t>=20).length>=4);
assert(A.zone(100)==="ASTEROID FIELD"&&A.zone(260)==="SPACE DEBRIS"&&A.zone(490)==="DEEP SPACE");
console.log("Sizes:",Math.min(...sizes).toFixed(1),"-",Math.max(...sizes).toFixed(1),"r; speeds:",Math.min(...speeds).toFixed(0),"-",Math.max(...speeds).toFixed(0),"px/s; first UFO shots:",Math.min(...firstShots).toFixed(1),"-",Math.max(...firstShots).toFixed(1),"s.");
console.log("Two-control steering, fuel and shield pickups, UFO attacks and collision, escalating difficulty and navigability passed.");

// Cargo earns points only at the contact confirmation; supplies never do.
// Multiple station visits carry the delivered score but not old cargo.
q=isolated();q.pickups=[{kind:"cargo",x:q.x,y:q.y,r:16,vy:0,age:0}];A.step(q,idle,dt);
assert.equal(q.cargo,1);assert.equal(q.score,0);
q.km=4999.9;A.step(q,idle,dt);assert.equal(q.phase,"docking");assert.equal(q.score,0);
run(q,idle,A.CONTACT_TIME+A.DELIVERY_TIME+.1);assert.equal(q.score,100);assert.equal(q.delivered,1);assert.equal(q.cargo,0);
assert(A.nextLeg(q));assert.equal(q.score,100);assert.equal(q.delivered,0);assert.equal(A.destination(q),10000);
q.phase="space";q.nextWave=Infinity;q.cargo=2;q.km=9999.9;A.step(q,idle,dt);run(q,idle,A.CONTACT_TIME+A.DELIVERY_TIME+.1);
assert.equal(q.score,300);assert.equal(q.delivered,2);assert(A.nextLeg(q));assert.equal(A.destination(q),15000);
q.phase="space";q.cargo=5;q.shield=0;q.hazards=[rock(q.x,q.y)];A.step(q,idle,dt);assert.equal(q.phase,"crash");assert.equal(q.score,300);assert.equal(q.cargo,0);
// Gravity is real movement, can be countered by fuel-driven thrust, and
// is not deflected by the force field. Wormholes begin on level two.
const well=(x,y)=>({kind:"wormhole",x,y,r:28,vx:0,vy:0,phase:0,age:0});
q=isolated();q.leg=2;q.x=200;q.hazards=[well(272,q.y)];assert(A.gravityPull(q)>0);run(q,idle,.25);assert(q.x>208);
q=isolated();q.leg=2;q.x=200;q.hazards=[well(272,q.y)];run(q,{left:true},.5);assert(q.x<150);assert(q.fuel<100);
q=isolated();q.leg=2;q.x=200;q.hazards=[well(128,q.y)];run(q,{right:true},.5);assert(q.x>250);
q.fieldCharge=1;assert(A.activateField(q));assert(!q.hazards[0].repelled);
for(const shield of [0,1,3]){
  q=isolated();q.leg=2;q.shield=shield;q.cargo=2;q.hazards=[well(q.x,q.y)];
  assert(!A.collide(q,q.hazards[0]));run(q,idle,.5);
  assert.equal(q.phase,"space");assert.equal(q.shield,shield);assert.equal(q.impacts,0);
  assert.equal(q.cargo,2);assert.equal(q.hitFlash,0);assert.equal(q.invuln,0);
  assert(!q.hazards[0].hit);assert(q.hazards.includes(q.hazards[0]));
}
console.log("Wormhole centre passage cannot damage shield, ship or cargo.");
for(const leg of [1,2,3]){
  q=A.create("cadet",4);q.leg=leg;q.baseKm=(leg-1)*5000;q.km=q.baseKm;A.launch(q);while(q.phase==="launch")A.step(q,idle,dt);q.invuln=1000;
  let wells=0,cargo=0,seen=new Set();for(let i=0;i<60*56;i++){A.step(q,idle,dt);for(const o of q.hazards.concat(q.pickups)){if(seen.has(o))continue;seen.add(o);if(o.kind==="wormhole")wells++;if(o.kind==="cargo")cargo++;}}
  assert(leg===1?wells===0:wells>=2);assert(cargo>=3);console.log("Level",leg,"wormholes",wells,"cargo",cargo);
}
console.log("Cargo accounting, station spacing and fuel-driven gravitational escape passed.");

// Stronger wells attract in either direction and overlapping wells remain escapable.
q=isolated();q.leg=2;q.x=200;q.hazards=[well(250,q.y)];assert(A.gravityPull(q)>145);
q.hazards=[well(150,q.y)];assert(A.gravityPull(q)<-145);
q.hazards=[well(215,q.y),well(218,q.y),well(220,q.y)];assert(A.gravityPull(q)>200&&A.gravityPull(q)<245);
run(q,{left:true},.5);assert(q.x<200&&q.shield===3);
// Only the distinct raider fires a twin spread, and never before level three.
for(const leg of [1,2,3,4])for(const variant of ["single","twin"]){
  q=isolated();q.leg=leg;q.km=(leg-1)*5000+100;q.flightTime=29;
  const o={...rock(q.x,150,25),kind:"ufo",variant,charge:0,shootState:0};q.hazards=[o];run(q,idle,.7);
  assert.equal(q.shots.length,leg>=3&&variant==="twin"?2:1);
  if(q.shots.length===2)assert(new Set(q.shots.map(o=>o.vx.toFixed(2))).size===2);
}
for(const leg of [1,2,3,4]){
  q=A.create("cadet",12);q.leg=leg;q.baseKm=q.km=(leg-1)*5000;A.launch(q);while(q.phase==="launch")A.step(q,idle,dt);q.invuln=1000;
  const seen=new Set(),variants=new Set();let laserPowers=0;
  for(let f=0;f<56*60;f++){A.step(q,idle,dt);for(const o of q.hazards.concat(q.pickups,q.scheduled)){if(seen.has(o))continue;seen.add(o);if(o.kind==="ufo")variants.add(o.variant);if(o.kind==="laserPower")laserPowers++}}
  assert(variants.has("single"));assert.equal(variants.has("twin"),leg>=3);assert.equal(laserPowers>0,leg>=4);
}
// One five-second beam charge, separate from the banked field. It destroys
// threats and bolts without touching cargo, shields, fuel or gravity wells.
q=isolated();q.laserCharge=1;assert.equal(A.activateLaser(q),false);
q.leg=4;q.km=15100;q.laserCharge=0;q.fieldCharge=1;
q.pickups=[{kind:"laserPower",x:q.x,y:q.y,r:17,vy:0,age:0}];A.step(q,idle,dt);
assert.equal(q.laserCharge,1);assert.equal(q.cargo,0);assert.equal(q.score,0);assert.equal(A.nextPower(q),"laser");
assert.equal(A.activatePower(q),"laser");assert.equal(q.laserTime,5);assert.equal(q.laserCharge,0);assert.equal(q.fieldCharge,1);assert.equal(A.activatePower(q),false);
q.hazards=[rock(q.x,100),{...rock(q.x,200),kind:"junk"},{...rock(q.x,300),kind:"ufo",shootState:0},well(q.x,380),rock(q.x-100,150),rock(q.x,q.y+70)];
q.shots=[{kind:"laser",x:q.x,y:q.y-65,r:5,vx:0,vy:400,age:0}];
q.pickups=[{kind:"cargo",x:q.x,y:250,r:16,vy:0,age:0}];A.step(q,idle,dt);
assert.equal(q.laserHits,4);assert.equal(q.laserBursts.length,4);assert.equal(q.hazards.length,3);assert(q.hazards.some(o=>o.kind==="wormhole"));assert.equal(q.shots.length,0);assert.equal(q.pickups.length,1);assert.equal(q.score,0);assert.equal(q.shield,3);
run(q,idle,4.8);assert(q.laserTime>0);run(q,idle,.2);assert.equal(q.laserTime,0);assert.equal(q.laserBursts.length,0);assert.equal(A.nextPower(q),"field");assert.equal(A.activatePower(q),"field");
q.hazards=[];q.shots=[];q.pickups=[];q.laserCharge=1;q.km=19999.9;A.step(q,idle,dt);assert.equal(q.fieldTime,0);assert.equal(q.laserTime,0);run(q,idle,A.CONTACT_TIME+A.DELIVERY_TIME+.1);assert(A.nextLeg(q));assert.equal(q.laserCharge,1);assert.equal(q.leg,5);
console.log("Stronger escapable gravity, level-gated twin-shot raiders and laser pickups, 5-second straight beam and independent banked charges passed.");

// A narrow beam pulses, misses pulses as the charge depletes, and cannot hit
// outside its displayed width. The final flicker affects both art and collision.
q=isolated();q.leg=4;q.km=15100;q.laserCharge=1;assert(A.activateLaser(q));
assert(A.LASER_HALF_WIDTH<3);
const strong=A.laserIntensity(q);run(q,idle,.1);assert(A.laserIntensity(q)<strong);
let flickers=0,lit=0;for(let i=0;i<60*5;i++){if(q.laserTime<1.1&&q.laserTime>0){if(A.laserIntensity(q)===0)flickers++;else lit++}A.step(q,idle,dt)}assert(flickers>0&&lit>0);assert.equal(A.laserIntensity(q),0);
// Approach never erases visible traffic. Let a final rock, shot and cargo
// leave the camera first, even if the distance counter has reached its target.
q=isolated();q.km=4999.99;q.x=200;q.cargo=3;
const tail={...rock(45,625,20),vy:95};q.hazards=[tail];q.pickups=[{kind:"fuel",x:350,y:660,r:15,vy:130,age:0}];
q.shots=[{kind:"laser",x:365,y:640,r:5,vx:0,vy:250,age:0}];
A.step(q,idle,dt);assert.equal(q.km,5000);assert.equal(q.phase,"space");assert(q.hazards.includes(tail));assert(tail.y>625);
run(q,idle,.5);assert.equal(q.phase,"space");assert(q.hazards.includes(tail));
run(q,idle,1.1);assert.equal(q.phase,"docking");assert.equal(q.hazards.length,0);assert.equal(q.shots.length,0);assert.equal(q.pickups.length,0);assert(q.stationOffset< -650);assert.equal(q.score,0);
let offset=q.stationOffset;while(q.dockTime<2.55){A.step(q,idle,dt);assert(q.stationOffset>=offset);offset=q.stationOffset}
while(q.dockTime<2.8)A.step(q,idle,dt);
assert(q.stationOffset<0&&q.stationOffset>-5);assert.equal(q.x,200);assert(q.y<270);assert(q.reverseBurn>0);assert.equal(q.score,0);
while(q.dockTime<A.CONTACT_TIME-.03)A.step(q,idle,dt);assert(Math.abs(q.y-(A.SHIP_Y+q.stationOffset))<2);assert.equal(q.score,0);
while(q.dockTime<A.CONTACT_TIME)A.step(q,idle,dt);assert.equal(q.y,A.SHIP_Y+q.stationOffset);assert.equal(q.score,300);assert.equal(q.delivered,3);assert.equal(q.cargo,0);assert.equal(q.phase,"docking");
run(q,idle,A.DELIVERY_TIME+.1);assert.equal(q.phase,"docked");assert.equal(q.score,300);
// All normal level endings naturally clear within a few seconds, including
// the fastest Pilot waves. No late waves appear after reaching the station.
for(const level of ["cadet","pilot"])for(const leg of [1,2,3,4]){
  q=A.create(level,25);q.leg=leg;q.baseKm=q.km=(leg-1)*5000;A.launch(q);q.invuln=1000;let capped=null;
  for(let f=0;f<80*60&&q.phase!=="docked";f++){
    const waves=q.waves;A.step(q,idle,dt);
    if(q.km===A.destination(q)){if(capped===null)capped=q.t;else assert.equal(q.waves,waves)}
    if(q.phase==="docking")assert(q.t-capped<10,"natural clearing + docking should finish promptly");
  }
  assert.equal(q.phase,"docked",level+" leg "+leg);
}
console.log("Laser pulse and end flicker, natural final-wave exit, above-to-below station flyby, retro-thrust, and one-time delivery passed.");

// Jettisoned booster release coordinates are immutable regardless of steering.
const left=launch("cadet",81),right=launch("cadet",81);
const release=A.spentBoosterPose(left);assert.equal(release.x,left.x);assert.equal(release.y,A.SHIP_Y+30);
run(left,{left:true},.75);run(right,{right:true},.75);
assert(Math.abs(left.x-right.x)>150);assert.deepEqual(A.spentBoosterPose(left),A.spentBoosterPose(right));
assert(A.spentBoosterPose(left).y>release.y+30);assert(Math.abs(A.spentBoosterPose(left).x-release.x)<10);
run(left,idle,1.5);assert.equal(A.spentBoosterPose(left),null);
// Smooth easing and orbital drift keep the station's motion continuous and
// the ship attached to the same contact point throughout delivery and departure.
q=isolated();q.km=4999.99;q.cargo=1;A.step(q,idle,dt);
let last=q.stationOffset,prevV=0,maxAcceleration=0,minOffset=-Infinity;
while(q.dockTime<A.CONTACT_TIME+A.DELIVERY_TIME-1e-8){
  A.step(q,idle,dt);const v=(q.stationOffset-last)/dt;maxAcceleration=Math.max(maxAcceleration,Math.abs(v-prevV)/dt);prevV=v;last=q.stationOffset;
  if(q.dockTime>=A.CONTACT_TIME){assert.equal(q.y,A.SHIP_Y+q.stationOffset);assert(q.stationOffset<minOffset||minOffset===-Infinity);minOffset=q.stationOffset}
}
assert(maxAcceleration<750,"station acceleration remains smoothly bounded");
assert(q.stationOffset< -10&&q.stationOffset> -15);const dockedY=q.y;assert(A.nextLeg(q));assert.equal(q.y,dockedY);
run(q,idle,1);assert(Math.abs(q.y-A.SHIP_Y)<.1||q.phase==="space");
console.log("Free-falling spent booster, eased station approach, upward orbital drift and seamless dock-to-launch position passed.");

// Track the independently randomized anomalies across several complete legs.
const counts=[];const placements=new Set();let pairCount=0;
for(const leg of [1,2,3,4,5,6,8]){
  let total=0,rifts=0;
  for(let seed=1;seed<=8;seed++){
    q=A.create("cadet",seed*73);q.leg=leg;q.baseKm=q.km=(leg-1)*5000;A.launch(q);q.invuln=1000;
    const seen=new Set(),sizes=new Set(),positions=new Set();let wells=0,rf=0;
    for(let i=0;i<80*60&&q.phase!=="docked";i++){
      A.step(q,idle,dt);
      for(const o of q.hazards.concat(q.scheduled))if(!seen.has(o)){
        seen.add(o);if(o.kind==="wormhole"){wells++;positions.add(Math.round(o.x));sizes.add(Math.round(o.r));if(leg===2)placements.add(Math.round(o.x))}if(o.kind==="rift")rf++;
      }
      if(q.hazards.filter(o=>o.kind==="wormhole"&&o.y>=0&&o.y<=700).length>=2)pairCount++;
    }
    assert.equal(q.phase,"docked");assert.equal(q.impacts,0);
    assert(leg===1?wells===0:wells>=4);if(leg>=2)assert(sizes.size>=3&&positions.size>=3);
    assert(leg<A.RIFT_LEVEL?rf===0:rf>=2);total+=wells;rifts+=rf;
  }
  counts.push(total/8);console.log("Anomalies level",leg,": average wells",total/8,"rifts",rifts/8);
}
assert(placements.size>15&&pairCount>0);assert(counts[3]>counts[1]&&counts.at(-1)>counts[3]);
// A real filament contact relocates the ship without touching paid cargo,
// fuel, shield or earned distance. Laser and field do not remove anomalies.
const filament=(x,y)=>({kind:"rift",x,y,r:54,age:0,phase:0,vx:0,vy:0,hit:false});
const exits=new Set();
for(let seed=1;seed<=12;seed++){
  q=A.create("cadet",seed);Object.assign(q,{leg:5,phase:"space",km:20100,nextWave:Infinity,shield:seed%4,cargo:3,score:400,fuel:65,x:200});
  const o=filament(q.x,q.y);q.hazards=[o];assert(!A.collide(q,o));assert(A.touchesRift(q,o));
  A.step(q,idle,dt);assert.equal(q.riftCount,1);assert(Math.abs(q.x-200)>=72);assert(q.x>=26&&q.x<=374);assert.equal(q.y,A.SHIP_Y);assert(q.km>20100&&q.km<20102);assert.equal(q.cargo,3);assert.equal(q.score,400);assert.equal(q.fuel,65);assert.equal(q.shield,seed%4);assert.equal(q.impacts,0);assert(q.invuln>0);assert.equal(q.hazards.length,0);assert(q.riftFlash);
  exits.add(Math.round(q.x));const next=filament(q.x,q.y);q.hazards=[next];assert(!A.touchesRift(q,next));A.step(q,idle,dt);assert.equal(q.riftCount,1);q.hazards=[];
  run(q,idle,.9);assert.equal(q.riftFlash,null);
}
assert(exits.size>=10);
q=isolated();q.leg=5;q.km=20100;const f=filament(q.x,q.y-200);q.hazards=[f];q.laserCharge=1;assert(A.activateLaser(q));A.step(q,idle,dt);assert(!f.hit&&q.laserHits===0);q.laserTime=0;q.fieldCharge=1;assert(A.activateField(q));assert(!f.repelled);
q=isolated();q.leg=5;q.km=20100;q.hazards=[filament(q.x+70,q.y)];A.step(q,idle,dt);assert.equal(q.riftCount,0);
console.log("Randomized increasing wormhole encounters, level-five filament unlock, non-damaging randomized jump with brief grace, and anomaly power-up immunity passed.");
