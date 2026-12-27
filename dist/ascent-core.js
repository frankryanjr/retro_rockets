/* Asteroids endurance flight – independent from the landing physics and score service.
   World coordinates and distances are arcade-scaled. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.AscentCore=api})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const W=400,H=700,STAGE_ALT=100,SHIP_Y=490,CRAFT_WIDTH=.66,SIDE_FUEL_RATE=3,MAX_SHIELD=3,FUEL_PICKUP=40,FIRST_ENCOUNTER=5.2,FIELD_DURATION=5,FIELD_RADIUS=116,LASER_DURATION=5,LASER_HALF_WIDTH=2.2,LANES=[43,122,200,278,357];
  const FIRST_LEG_KM=5000,LEG_KM=5000,STATION_PASS_TIME=2.7,CONTACT_TIME=4.8,DELIVERY_TIME=1.65,FINAL_WAVE_GAP=3.2,CARGO_POINTS=100,WELL_RADIUS=112,WELL_PULL=270,WELL_MAX=235,RIFT_LEVEL=5,RIFT_GRACE=.85,RIFT_COOLDOWN=1.5;
  const destination=s=>s.leg*LEG_KM;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function random(seed){let n=seed|0;return()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}
  const zone=km=>km<100?"ASCENT":km<260?"ASTEROID FIELD":km<490?"SPACE DEBRIS":"DEEP SPACE";
  function create(level="cadet",seed=1){
    return {level:level==="pilot"?"pilot":"cadet",r:random(seed),anomalyR:random(seed^0x67A94C52),phase:"pad",leg:1,baseKm:0,dockTime:0,stationOffset:-760,departureOffset:0,spentBooster:null,reverseBurn:0,t:0,km:0,speed:0,fuel:100,shield:MAX_SHIELD,x:245,y:SHIP_Y,vx:0,tilt:0,burn:0,sideBurn:0,stageTime:0,flightTime:0,scroll:0,nextWave:FIRST_ENCOUNTER,waves:0,lastUfoWave:-100,ufoCount:0,nextField:7,fieldCharge:0,fieldTime:0,nextLaser:8.5,laserCharge:0,laserTime:0,powerNext:"field",laserBursts:[],laserHits:0,safeLane:2,hazards:[],scheduled:[],shots:[],pickups:[],crash:"",flash:0,hitFlash:0,invuln:0,notice:"",noticeTimer:0,crashAge:0,crashMotion:null,cleared:0,impacts:0,cargo:0,delivered:0,score:0,pickupCue:false,nextWell:null,nextRift:null,riftCooldown:0,riftFlash:null,riftCount:0,fired:0,cleanStreak:0,wellsEscaped:0,twinDodges:0,twinSeq:0,twinVolleys:{},laserUseHits:0,laserMax:0,fieldUseHits:0,fieldMax:0};
  }
  function launch(s){if(s.phase==="pad"){s.phase="launch";s.burn=1}return s}
  function nextLeg(s){
    if(s.phase!=="docked")return false;
    // Keep the run's distance, random sequence, stars and any unused super power-ups.
    // The replacement stack gets fresh tanks, shields and level counters.
    const next=create(s.level);
    Object.assign(next,{leg:s.leg+1,baseKm:s.km,km:s.km,r:s.r,anomalyR:s.anomalyR,t:s.t,scroll:s.scroll,
      x:W/2,y:SHIP_Y+s.stationOffset,departureOffset:s.stationOffset,fieldCharge:s.fieldCharge,laserCharge:s.laserCharge,powerNext:s.powerNext,bestGhost:s.bestGhost,score:s.score,cleanStreak:s.cleanStreak});
    Object.assign(s,next);
    launch(s);
    return true;
  }
  function approach(s){
    s.km=destination(s);
    s.phase="docking";s.dockTime=0;s.entryX=s.x;s.entryTilt=s.tilt;
    s.stationOffset=-760;s.passX=s.x<200?112:288;
    s.speed=s.vx=s.sideBurn=s.fieldTime=s.laserTime=s.hitFlash=s.noticeTimer=0;
    // Traffic has already cleared the screen naturally; only transient sparks remain.
    s.laserBursts=[];s.riftFlash=null;
  }
  // Quintic easing keeps acceleration continuous at the ends of a manoeuvre.
  const ease=n=>{const u=clamp(n,0,1);return u*u*u*(10+u*(-15+6*u))};
  function stationDrift(t){
    // Ease into a modest upward orbital drift as the flyby settles. Integrating
    // a smooth velocity ramp avoids a second start/stop at the turning point.
    const u=Math.max(0,t-2.15),ramp=.9,q=Math.min(1,u/ramp);
    return -3.2*(ramp*(q*q*q-.5*q*q*q*q)+Math.max(0,u-ramp));
  }
  function dock(s,dt){
    const t=s.dockTime=Math.min(CONTACT_TIME+DELIVERY_TIME,s.dockTime+dt);
    const bump=(a,b)=>t>a&&t<b?Math.sin(Math.PI*(t-a)/(b-a)):0;
    const previousOffset=s.stationOffset,previousY=s.y;
    // The station descends through the view as the orbiter flies past it.
    // Pass to one side, then centre over the booster once the cradle is below.
    const drift=stationDrift(t);
    s.stationOffset=-760*(1-ease(t/STATION_PASS_TIME))+drift;
    s.x=s.entryX+(s.passX-s.entryX)*ease(t/.9)+(W/2-s.passX)*ease((t-1.6)/1.05);
    s.tilt=s.entryTilt*(1-ease(t/.65));
    const descent=ease((t-2.55)/(CONTACT_TIME-2.55));
    s.y=SHIP_Y-255*(ease(t/1.95)-descent)+drift*descent;
    // Nose retro-jets start the return; the main engine brakes before contact.
    s.reverseBurn=.75*bump(2.42,3.35);
    s.burn=.42*bump(0,1.52)+.62*bump(3.55,4.76);
    s.scroll+=(s.stationOffset-previousOffset)*.72-(s.y-previousY)*.5;
    if(t>=CONTACT_TIME){
      if(s.cargo>0){s.delivered+=s.cargo;s.score+=s.cargo*CARGO_POINTS;s.cargo=0}
      s.shield=MAX_SHIELD;s.fuel=100;s.burn=s.reverseBurn=0;s.y=SHIP_Y+s.stationOffset;
      if(t>=CONTACT_TIME+DELIVERY_TIME-1e-8){s.cleanStreak=s.impacts===0?s.cleanStreak+1:0;s.phase="docked"};
    }
  }
  function stage(s){
    // Separate booster and orbiter tanks. No refuel after separation except pickups.
    s.phase="space";s.km=s.baseKm+STAGE_ALT;s.speed=s.level==="pilot"?52:46;s.fuel=100;s.stageTime=s.t;s.flightTime=0;s.nextWave=FIRST_ENCOUNTER;s.flash=.75;s.x=clamp(s.x,26,W-26);s.y=SHIP_Y;s.sideBurn=0;s.burn=0;
    // Release pose is captured once. The discarded stage coasts separately;
    // subsequent orbiter steering or tilt cannot change the booster trajectory.
    s.spentBooster={x:s.x,y:s.y+30,at:s.t};
  }
  function spentBoosterPose(s){
    const b=s.spentBooster;if(!b)return null;
    const t=Math.max(0,s.t-b.at),y=b.y+24*t+47*t*t;
    if(y>H+30)return null;
    return {x:b.x-8*t,y,angle:-.07*t};
  }
  const growthAt=s=>clamp(s.flightTime/18,0,1.35);
  // Difficulty depends on when a wave actually reaches the ship, not when it is planned.
  // Shorter warm-up and a modestly faster cadence after the first station.
  const pressureAt=(s,t)=>clamp((t-FIRST_ENCOUNTER)/(s.leg===1?36:20),0,s.leg===1?.73:1);
  function obstacle(kind,target,s,arrival,pressure){
    const hard=s.level==="pilot",roll=s.r();
    // Distinct silhouettes: small fast meteors, ordinary rocks, large slow boulders.
    const r=kind==="ufo"?24+s.r()*5:kind==="junk"?14+s.r()*10:roll<.28?10+s.r()*9:roll>.74?35+s.r()*11:21+s.r()*12;
    const mult=kind==="ufo"?.76+s.r()*.16:kind==="junk"?.9+s.r()*.42:r<20?1.32+s.r()*.42:r>34?.76+s.r()*.22:1+s.r()*.30;
    const vy=(175+pressure*192+(hard?18+pressure*10:0))*mult;
    const startY=-r-16,from=clamp(target+(s.r()-.5)*(kind==="ufo"?175:135),r+4,W-r-4);
    // Stagger entry times so objects with genuinely different velocities arrive
    // near the same encounter. One corridor stays open rather than random walls.
    const travel=(SHIP_Y-startY)/vy,entry=arrival-travel;
    const vx=(target-from)/travel,phi=s.r()*Math.PI*2;
    const n=kind==="rock"?7+Math.floor(s.r()*4):9;
    const points=Array.from({length:n},(_,i)=>[i*Math.PI*2/n,.70+s.r()*.30]);
    return {kind,x:from,y:startY,r,baseX:from,targetX:target,vx,vy,entry,phase:phi,spin:(s.r()<.5?-1:1)*(.35+s.r()*(kind==="junk"?2.4:1.15)),points,age:0,cleared:false,hit:false,fast:kind==="rock"&&r<20,charge:0,shootState:0,aimX:0,aimY:SHIP_Y};
  }
  function planAnomalies(s,arrival,pressure){
    const r=s.anomalyR;let gap=0;
    if(s.leg>=2){
      if(s.nextWell===null)s.nextWell=8.5+r()*4.5;
      if(arrival>=s.nextWell){
        const difficulty=Math.min(5,s.leg-2),pair=s.leg>=3&&r()<Math.min(.48,.16+difficulty*.055);
        const x=clamp(r()<.48?s.x+(r()<.5?-1:1)*(34+r()*65):48+r()*(W-96),48,W-48);
        for(const target of pair?[x,clamp(x<W/2?x+145+r()*45:x-145-r()*45,40,W-40)]:[x]){
          const size=23+r()*11,vy=135+pressure*45+r()*36,offset=target===x?0:.45+r()*.65;
          s.scheduled.push({kind:"wormhole",x:target,y:-size-16,r:size,vx:0,vy,entry:Math.max(0,arrival+offset-(SHIP_Y+size+16)/vy),age:0,phase:r()*6.28,spin:1.2,hit:false});
        }
        s.nextWell=arrival+Math.max(4.4,7.3-difficulty*.63)+r()*3.8;gap=1;
      }
    }
    if(s.leg>=RIFT_LEVEL){
      if(s.nextRift===null)s.nextRift=12+r()*5;
      if(arrival>=s.nextRift&&gap===0){
        const size=46+r()*15,vy=145+pressure*45+r()*32,x=clamp(r()<.55?s.x+(r()-.5)*95:55+r()*(W-110),55,W-55);
        s.scheduled.push({kind:"rift",x,y:-size-16,r:size,vx:(r()-.5)*13,vy,entry:Math.max(0,arrival-(SHIP_Y+size+16)/vy),age:0,phase:r()*6.28,hit:false});
        s.nextRift=arrival+Math.max(7,12-(s.leg-RIFT_LEVEL)*.65)+r()*5;gap=.8;
      }
    }
    return gap;
  }
  function plan(s){
    const hard=s.level==="pilot",arrival=s.nextWave,pressure=pressureAt(s,arrival);
    const aimX=clamp(s.x,25,W-25);
    // Anomalies add variety without replacing the normal encounter or its
    // supplies. Independent RNG leaves the first-level tuning unchanged.
    const anomalyGap=planAnomalies(s,arrival,pressure);
    const aim=s.waves%2===0;
    const allowed=LANES.map((x,i)=>({x,i})).filter(l=>!aim||Math.abs(l.x-aimX)>=77);
    const near=allowed.filter(l=>Math.abs(l.i-s.safeLane)<=1);
    const pool=near.length?near:allowed;
    const safe=pool[Math.floor(s.r()*pool.length)];s.safeLane=safe.i;
    const targets=[];
    if(aim)targets.push(aimX);
    const candidates=LANES.filter((x,i)=>i!==safe.i&&(!aim||Math.abs(x-aimX)>=67));
    for(let i=candidates.length-1;i>0;i--){const j=Math.floor(s.r()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]]}
    // First few encounters are solitary rocks. Increase the crowding as the pilot settles in.
    const count=1+(arrival>=(s.leg===1?15:11)&&(arrival>=21||s.r()<.35+pressure)?1:0)
      +(s.leg>=2&&arrival>=20&&s.r()<Math.min(.85,.12+pressure*.65+(hard?.14:0))?1:0);
    for(const x of candidates){if(targets.length>=count)break;targets.push(clamp(x+(s.r()-.5)*12,22,W-22))}
    for(let n=0;n<targets.length;n++){
      // Start with rocks, then introduce debris and finally hostile saucers.
      // Guarantee a first UFO but space out later attacks as traffic intensifies.
      const k=s.r(),ufo=arrival>=(s.leg===1?24:18)&&n===targets.length-1&&(s.lastUfoWave<0||s.waves-s.lastUfoWave>=5||(pressure>.8&&s.waves-s.lastUfoWave>=3&&k<.35));
      if(ufo)s.lastUfoWave=s.waves;
      const kind=ufo?"ufo":arrival>=11&&k<.35?"junk":"rock";
      const o=obstacle(kind,targets[n],s,arrival,pressure);
      if(ufo){o.variant=s.leg>=3&&s.ufoCount%2===0?"twin":"single";s.ufoCount++}
      o.entry=Math.max(0,o.entry);
      s.scheduled.push(o);
    }
    // A pickup crosses the open lane just after the obstacles. More regular
    // than before, but still requires moving towards it, not waiting in centre.
    if(s.waves%4===2){
      const kind=Math.floor(s.waves/4)%2===0?"shield":"fuel",r=15,vy=215+pressure*125;
      s.scheduled.push({kind,x:safe.x,y:-r-12,r,vy,entry:Math.max(0,arrival+.2-(SHIP_Y+r+12)/vy),age:0,collected:false,pickup:true});
    }
    // A rare, bankable super power-up travels through a safe corridor; keep
    // normal fuel and shield opportunities unchanged and avoid stacking icons.
    const fieldThisWave=arrival>=s.nextField&&s.waves%2===1;
    if(fieldThisWave){
      const r=17,vy=215+pressure*125;
      s.scheduled.push({kind:"field",x:safe.x,y:-r-12,r,vy,entry:Math.max(0,arrival+.2-(SHIP_Y+r+12)/vy),age:0,collected:false,pickup:true});
      s.nextField=arrival+14;
    }
    if(s.leg>=4&&arrival>=s.nextLaser&&s.waves%2===1&&!fieldThisWave){
      const r=17,vy=215+pressure*125;
      s.scheduled.push({kind:"laserPower",x:safe.x,y:-r-12,r,vy,entry:Math.max(0,arrival+.2-(SHIP_Y+r+12)/vy),age:0,collected:false,pickup:true});
      s.nextLaser=arrival+18;
    }
    // Valuable cargo is separate from supplies. Give it its own encounter.
    if(s.waves%4===0){
      const r=16,vy=205+pressure*120;
      s.scheduled.push({kind:"cargo",x:safe.x,y:-r-12,r,vy,entry:Math.max(0,arrival+.24-(SHIP_Y+r+12)/vy),age:0,collected:false,pickup:true});
    }
    s.waves++;
    s.nextWave+=anomalyGap+(s.leg===1?(hard?2.16:2.42)-pressure*1.17:((hard?1.95:2.2)-pressure*(hard?1.42:1.57))*.98);
  }
  const anomaly=o=>o.kind==="wormhole"||o.kind==="rift";
  function riftPoints(o){
    const a=o.phase||0,t=o.age||0,r=o.r,points=[];
    // A continuous travelling wave rather than a rigid lightning shape.
    // The renderer and contact test both trace this same moving centreline.
    for(let i=0;i<=36;i++){
      const f=i/36,u=f*2-1;
      const dx=r*(.26*Math.sin(f*7.7+a-t*1.85)+.095*Math.sin(f*15-a+t*1.16)+.045*Math.sin(f*25+t*2.7));
      points.push([o.x+dx,o.y+u*r]);
    }
    return points;
  }
  function pointSegmentDistance(x,y,a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);
    return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);
  }
  function touchesRift(s,o){
    if(o.kind!=="rift"||o.hit||s.riftCooldown>0||Math.abs(o.x-s.x)>o.r+24||Math.abs(o.y-s.y)>o.r+40)return false;
    const pts=riftPoints(o),a=s.tilt*Math.PI/180;
    for(const dy of [-23,0,23]){
      const x=s.x-Math.sin(a)*dy,y=s.y+Math.cos(a)*dy;
      for(let j=1;j<pts.length;j++)if(pointSegmentDistance(x,y,pts[j-1],pts[j])<14)return true;
    }
    return false;
  }
  function teleport(s,o){
    const old=s.x,r=s.anomalyR;
    // Choose a random distant lateral position. Prefer a clear exit but never
    // change the earned altitude, cargo, fuel, score or shield charge.
    const candidates=[];
    for(let j=0;j<20;j++){const x=28+r()*(W-56);if(Math.abs(x-old)>=72)candidates.push(x)}
    if(!candidates.length)candidates.push(old<W/2?W-32:32);
    const dangers=s.hazards.concat(s.shots).filter(h=>!h.hit&&!anomaly(h)&&!h.repelled);
    const clearance=x=>Math.min(1e4,...dangers.map(h=>Math.hypot(x-h.x,Math.max(0,Math.abs(s.y-h.y)-35))-h.r));
    const target=candidates.find(x=>clearance(x)>36)??candidates.reduce((a,b)=>clearance(b)>clearance(a)?b:a);
    o.hit=true;s.x=target;s.vx=0;s.tilt=0;s.sideBurn=0;s.riftCooldown=RIFT_COOLDOWN;
    s.invuln=Math.max(s.invuln,RIFT_GRACE);s.riftCount++;s.riftFlash={fromX:old,toX:target,y:s.y,age:0};
    notify(s,"RIFT JUMP!");
  }
  function collide(s,o){
    if(anomaly(o))return false;
    const a=s.tilt*Math.PI/180;
    for(const [dy,rr] of [[-22,10],[0,10],[21,12]]){
      const x=s.x-Math.sin(a)*dy,y=s.y+Math.cos(a)*dy;
      const hit=o.kind==="laser"?o.r:o.r*.87;
      // Preserve the vertical hull envelope but narrow its cross-section to
      // match the slimmer silhouette. Work in the tilted ship's local frame.
      const dx=o.x-x,ddy=o.y-y,localX=dx*Math.cos(a)+ddy*Math.sin(a),localY=-dx*Math.sin(a)+ddy*Math.cos(a);
      if(Math.hypot(localX/(hit+rr*CRAFT_WIDTH/.84),localY/(hit+rr))<1)return true;
    }
    return false;
  }
  function notify(s,text){s.notice=text;s.noticeTimer=1.05}
  function collect(s,p){
    if(p.kind==="cargo"){s.cargo++;notify(s,"CF-252 +1")}else if(p.kind==="fuel"){
      const old=s.fuel;s.fuel=clamp(s.fuel+FUEL_PICKUP,0,100);
      notify(s,s.fuel>old?"FUEL +"+Math.round(s.fuel-old)+"%":"FUEL FULL")
    }else if(p.kind==="field"){
      const old=s.fieldCharge;s.fieldCharge=1;s.powerNext="field";
      notify(s,old?"FIELD FULL":"FIELD READY");
    }else if(p.kind==="laserPower"){
      if(s.leg>=4){const old=s.laserCharge;s.laserCharge=1;s.powerNext="laser";notify(s,old?"LASER FULL":"LASER READY")}
    }else{
      const old=s.shield;s.shield=clamp(s.shield+1,0,MAX_SHIELD);
      notify(s,s.shield>old?"SHIELD +1":"SHIELD FULL")
    }
    p.collected=true;s.pickupCue=true;
  }
  function repel(s,o){
    if(o.repelled||anomaly(o))return;
    const dx=o.x-s.x,dy=o.y-s.y,d=Math.hypot(dx,dy),nx=d>1e-4?dx/d:0,ny=d>1e-4?dy/d:-1;
    // Transfer outward momentum, preserving some sideways drift. Once repelled,
    // a hazard coasts out of the viewport, including through side boundaries.
    const speed=o.kind==="laser"?850:680;
    o.vx=nx*speed+(o.vx||0)*.10;o.vy=ny*speed+(o.vy||0)*.10;
    o.repelled=true;o.fast=false;o.shootState=2;o.charge=0;s.fieldUseHits=(s.fieldUseHits||0)+1;s.fieldMax=Math.max(s.fieldMax||0,s.fieldUseHits);
  }
  function activateField(s){
    if(s.phase!=="space"||s.fieldCharge!==1||s.fieldTime>0||s.laserTime>0)return false;
    s.fieldCharge=0;s.fieldTime=FIELD_DURATION;s.fieldUseHits=0;
    // One screen-wide shockwave, followed by a moving local force field.
    for(const o of s.hazards.concat(s.shots))if(!o.hit&&o.y>=-o.r&&o.y<=H+o.r)repel(s,o);
    notify(s,"FORCE FIELD!");
    return true;
  }
  function nextPower(s){
    if(!s)return null;
    const field=!!s.fieldCharge,laser=s.leg>=4&&!!s.laserCharge;
    return field&&laser?(s.powerNext==="laser"?"laser":"field"):laser?"laser":field?"field":null;
  }
  function activateLaser(s){
    if(s.phase!=="space"||s.leg<4||s.laserCharge!==1||s.laserTime>0||s.fieldTime>0)return false;
    s.laserCharge=0;s.laserTime=LASER_DURATION;s.laserUseHits=0;notify(s,"LASER ACTIVE!");return true;
  }
  function activatePower(s){
    const kind=nextPower(s);
    return kind==="field"&&activateField(s)?"field":kind==="laser"&&activateLaser(s)?"laser":false;
  }
  function laserOrigin(s){const a=s.tilt*Math.PI/180;return {x:s.x+Math.sin(a)*34,y:s.y-Math.cos(a)*34}}
  function laserIntensity(s){
    if(!(s.laserTime>0))return 0;
    const elapsed=LASER_DURATION-s.laserTime;
    const pulse=.72+.28*Math.cos(elapsed*Math.PI*2*5);
    // Near depletion the beam misses whole pulses, then fades to zero.
    if(s.laserTime<1.1){
      const slot=Math.floor(elapsed*10);
      if(slot%3===1||slot%5===4)return 0;
      return pulse*Math.min(1,s.laserTime*5);
    }
    return pulse;
  }
  function beamHit(s,o){
    if(laserIntensity(s)<=0||o.hit||o.repelled||anomaly(o))return false;
    const {x,y}=laserOrigin(s);
    if(o.y-o.r>y||o.y+o.r<0||Math.abs(o.x-x)>o.r+LASER_HALF_WIDTH)return false;
    o.hit=true;s.laserHits++;s.laserUseHits=(s.laserUseHits||0)+1;s.laserMax=Math.max(s.laserMax||0,s.laserUseHits);s.laserBursts.push({x:o.x,y:o.y,r:o.r,age:0});return true;
  }
  function fieldRepel(s,o){if(s.fieldTime>0&&!o.repelled&&Math.hypot(o.x-s.x,o.y-s.y)<=FIELD_RADIUS+o.r)repel(s,o)}
  function visibleHazard(o){return !o.hit&&o.y-o.r<H+40&&(!o.repelled||(o.y+o.r>=-40&&o.x+o.r>=-40&&o.x-o.r<=W+40))}
  // World-fixed marker: it travels down the view as the current ship approaches
  // and passes its old altitude. The horizontal position is the saved final pose.
  function ghostY(km,bestKm){return SHIP_Y+(km-bestKm)*4.5}
  function impact(s,o){
    // A collision during the grace period removes the hazard, but not a charge.
    if(anomaly(o))return;
    o.hit=true;
    if(s.invuln>0)return;
    s.impacts++;
    if(s.shield>0){
      s.shield--;s.hitFlash=.72;s.invuln=.8;
      notify(s,s.shield===0?"SHIELD LOST":"SHIELD HIT");
      return;
    }
    // Capture the real contact and momentum before the controls stop.
    // These are arcade-space velocities for the visual ballistic debris.
    s.crashMotion={
      vx:clamp(s.vx*.6+(o.vx||0)*.10,-145,145),
      vy:clamp((o.vy||0)*.10,-45,60),
      x:clamp(o.x-s.x,-12,12),y:clamp(o.y-s.y,-29,26)
    };
    s.phase="crash";s.cargo=0;s.crash=o.kind==="laser"?"UFO LASER HIT":o.kind==="rock"?"ASTEROID COLLISION":o.kind==="junk"?"SPACE DEBRIS COLLISION":"ALIEN CRAFT COLLISION";s.speed=0;s.burn=0;s.sideBurn=0;s.crashAge=0;s.hitFlash=0;s.noticeTimer=0;s.fieldTime=s.laserTime=0;
  }
  function ufoRays(o){
    return (o.spread||[0]).map(offset=>{
      const x=o.x+(o.variant==="twin"&&offset!==0?Math.sign(offset)*o.r*.47:0),y=o.y+8;
      // The left emitter aims left of the target and right emitter right.
      const a=Math.atan2(o.aimY-y,o.aimX-x)-offset;
      return {x,y,a,length:Math.hypot(o.aimX-x,o.aimY-y)};
    });
  }
  function alien(s,o,dt){
    if(o.shootState===0&&o.y>=115&&o.y<250){
      // Locks the current position. The visible targeting line gives the player
      // time to react; the projectile never follows them afterwards.
      o.shootState=1;o.charge=.58;o.aimX=s.x;o.aimY=s.y;
      o.spread=s.leg>=3&&o.variant==="twin"?[-.14,.14]:[0];
    }
    if(o.shootState===1){
      o.charge-=dt;
      if(o.charge<=0){
        o.shootState=2;
        const speed=(s.level==="pilot"?445:390)+growthAt(s)*40;
        const rays=ufoRays(o),volley=rays.length===2?++s.twinSeq:0;if(volley)s.twinVolleys[volley]={count:0,failed:false};
        for(const {x,y,a} of rays)s.shots.push({kind:"laser",x,y,r:5,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,age:0,hit:false,volley});
        s.fired++;
      }
    }
  }
  function gravityPull(s){
    let pull=0;
    for(const o of s.hazards){
      if(o.kind!=="wormhole"||o.hit)continue;
      const dx=o.x-s.x,dy=o.y-s.y,d=Math.hypot(dx,dy);
      if(d>=WELL_RADIUS||d<.01)continue;
      pull+=WELL_PULL*(1-d/WELL_RADIUS)*dx/Math.max(15,d);
    }
    // Cap overlapping wells just below the weakest fully fueled thruster.
    return clamp(pull,-WELL_MAX,WELL_MAX);
  }
  function step(s,i,dt){
    if(s.phase==="crash")return s;
    dt=clamp(dt,0,.0334);
    s.fieldTime=Math.max(0,s.fieldTime-dt);if(s.fieldTime<1e-8)s.fieldTime=0;
    s.laserTime=Math.max(0,s.laserTime-dt);if(s.laserTime<1e-8)s.laserTime=0;
    for(const b of s.laserBursts)b.age+=dt;s.laserBursts=s.laserBursts.filter(b=>b.age<.35);
    s.riftCooldown=Math.max(0,s.riftCooldown-dt);if(s.riftFlash){s.riftFlash.age+=dt;if(s.riftFlash.age>.75)s.riftFlash=null}
    s.t+=dt;s.flash=Math.max(0,s.flash-dt);s.hitFlash=Math.max(0,s.hitFlash-dt);s.invuln=Math.max(0,s.invuln-dt);s.noticeTimer=Math.max(0,s.noticeTimer-dt);
    if(s.phase==="pad"||s.phase==="docked")return s;
    if(s.phase==="docking"){dock(s,dt);return s}
    if(s.phase==="launch"){
      s.burn=1;
      s.speed=clamp(s.speed+38*dt,0,56);
      s.km+=s.speed*dt;s.fuel=Math.max(0,100-(s.km-s.baseKm)*.86);
      s.y=SHIP_Y+s.departureOffset*(1-ease((s.km-s.baseKm)/6));
      if(s.km>=s.baseKm+STAGE_ALT)stage(s);
      return s;
    }
    const hard=s.level==="pilot",turn=(i.right?1:0)-(i.left?1:0),growth=growthAt(s);
    // Only Left and Right are active after automatic staging. No upward boost.
    const fuelRate=Math.abs(turn)*SIDE_FUEL_RATE;
    const fuel=fuelRate&&s.fuel>0?(dt>0?Math.min(1,s.fuel/(fuelRate*dt)):1):0;
    s.sideBurn=fuel?turn*fuel:0;s.burn=0;s.y=SHIP_Y;
    s.fuel=Math.max(0,s.fuel-fuelRate*dt*fuel);
    const targetV=s.sideBurn*(hard?265:245)+gravityPull(s);
    s.vx+=(targetV-s.vx)*(1-Math.exp(-dt*(s.sideBurn?10:hard?7:10)));
    if(Math.abs(s.vx)<.05)s.vx=0;
    s.x+=s.vx*dt;
    if(s.x<26||s.x>W-26){s.x=clamp(s.x,26,W-26);s.vx=0}
    const tiltTarget=clamp(s.vx*.085,-22,22);s.tilt+=(tiltTarget-s.tilt)*(1-Math.exp(-dt*12));
    s.flightTime+=dt;s.speed=(hard?52:46)+growth*34;s.km=Math.min(destination(s),s.km+s.speed*dt);
    const scrollSpeed=225+growth*105+(hard?28:0);s.scroll+=scrollSpeed*dt;
    // Plan just far enough ahead to bring every object in from off screen.
    // Do not queue any new wave close to the station. Existing arrivals,
    // projectiles and supplies continue moving until they are off-screen.
    const finalArrival=s.flightTime+(destination(s)-s.km)/s.speed-FINAL_WAVE_GAP;
    while(s.nextWave<=Math.min(finalArrival,s.flightTime+4.8-pressureAt(s,s.nextWave)*1.8))plan(s);
    s.scheduled=s.scheduled.filter(o=>{
      if(o.entry>s.flightTime)return true;
      (o.pickup?s.pickups:s.hazards).push(o);return false;
    });
    // Resolve filament contact before ordinary collisions in this frame.
    for(const o of s.hazards)if(o.kind==="rift"){
      o.age+=dt;o.y+=o.vy*dt;o.x=clamp(o.x+(o.vx||0)*dt,o.r+2,W-o.r-2);
      if(touchesRift(s,o))teleport(s,o);
    }
    for(const o of s.hazards){
      if(o.kind==="rift")continue;
      if(o.kind==="wormhole"&&!o.escaped){
        const dx=s.x-o.x,dy=s.y-o.y,d=Math.hypot(dx,dy);
        if(d<WELL_RADIUS*.75)o.enteredWell=true;
        if(o.enteredWell&&Math.abs(dy)<WELL_RADIUS*.7&&Math.abs(dx)>=WELL_RADIUS*.9&&Math.sign(dx)===Math.sign(s.sideBurn)&&s.sideBurn!==0){o.escaped=true;s.wellsEscaped++}
      }
      o.age+=dt;fieldRepel(s,o);o.y+=o.vy*dt;o.x=o.repelled?o.x+o.vx*dt:clamp(o.x+o.vx*dt,o.r+2,W-o.r-2);
      fieldRepel(s,o);if(beamHit(s,o))continue;if(o.kind==="ufo"&&!o.repelled)alien(s,o,dt);
      if(!o.hit&&!o.repelled&&collide(s,o)){impact(s,o);if(s.phase==="crash")break}
      if(!o.hit&&!o.cleared&&o.y-o.r>s.y+35){o.cleared=true;s.cleared++}
    }
    s.hazards=s.hazards.filter(visibleHazard);
    if(s.phase!=="crash")for(const o of s.shots){
      o.age+=dt;fieldRepel(s,o);o.x+=o.vx*dt;o.y+=o.vy*dt;fieldRepel(s,o);if(beamHit(s,o))continue;
      if(!o.hit&&!o.repelled&&collide(s,o)){impact(s,o);if(s.phase==="crash")break}
    }
    s.shots=s.shots.filter(o=>{
      const keep=!o.hit&&o.x>-30&&o.x<W+30&&o.y<H+40&&o.y>-50&&o.age<3.0;
      if(!keep&&o.volley&&s.twinVolleys[o.volley]){
        const v=s.twinVolleys[o.volley];v.count++;v.failed||=!!(o.hit||o.repelled);
        if(v.count===2){if(!v.failed)s.twinDodges++;delete s.twinVolleys[o.volley]}
      }
      return keep
    });
    if(s.phase!=="crash")for(const p of s.pickups){
      p.age+=dt;p.y+=p.vy*dt;
      if(!p.collected&&Math.abs(p.x-s.x)<p.r+18&&Math.abs(p.y-s.y)<p.r+29)collect(s,p);
    }
    s.pickups=s.pickups.filter(p=>!p.collected&&p.y-p.r<H+40);
    if(s.phase==="space"&&s.km>=destination(s)&&!s.hazards.length&&!s.shots.length&&!s.pickups.length&&!s.scheduled.length)approach(s);
    return s;
  }
  return {W,H,FIRST_LEG_KM,LEG_KM,destination,CONTACT_TIME,DELIVERY_TIME,STATION_PASS_TIME,nextLeg,STAGE_ALT,SHIP_Y,CRAFT_WIDTH,SIDE_FUEL_RATE,MAX_SHIELD,FUEL_PICKUP,FIELD_DURATION,FIELD_RADIUS,LASER_DURATION,LASER_HALF_WIDTH,CARGO_POINTS,WELL_RADIUS,WELL_PULL,gravityPull,create,launch,step,zone,random,collide,ghostY,activateField,activateLaser,activatePower,nextPower,laserOrigin,laserIntensity,spentBoosterPose,RIFT_LEVEL,RIFT_GRACE,riftPoints,touchesRift,ufoRays};
});
