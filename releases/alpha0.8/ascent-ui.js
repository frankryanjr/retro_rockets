/* Integration layer for the independent endurance mode. No online submissions. */
const AsteroidsUI=(()=>{
  let active=false,practice=false,practiceWaiting=false,state=null,phase="setup",demo=0,demonstrated=false,demoState=null,demoNeeds=true,newBest=false,legStartTime=0;
  const labels=["HEIGHT","DROP","DRIFT","TILT","FUEL"];
  const crashTitles=Object.freeze({"ASTEROID COLLISION":"ASTEROID IMPACT!","SPACE DEBRIS COLLISION":"DEBRIS IMPACT!","ALIEN CRAFT COLLISION":"UFO COLLISION!","UFO LASER HIT":"UFO LASER HIT!"});
  const ascentLabels=["DIST KM","SPEED","CF-252","SHIELD","FUEL"];
  const bestKey=()=>scoreKey("rr-ascent-distance-v1-"+lvl);
  const localBest=()=>Number(store.get(bestKey()))||0;
  const cargoKey=()=>scoreKey("rr-ascent-cargo-v1-"+lvl);
  const cargoBest=()=>Number(store.get(cargoKey()))||0;
  const poseKey=()=>scoreKey("rr-ascent-ghost-v1-"+lvl);
  function bestGhost(){
    const km=localBest();if(km<=0)return null;
    // Pre-ghost scores still have the correct distance. Centre the fallback
    // ghost; the previous lateral position was not saved.
    try{const p=JSON.parse(store.get(poseKey()));if(p&&p.km===km&&Number.isFinite(p.x)&&Number.isFinite(p.tilt))return {km,x:Math.max(26,Math.min(374,p.x)),tilt:Math.max(-22,Math.min(22,p.tilt))}}catch(e){}
    return {km};
  }
  const screenTouches=new Map();
  let tapDirection=null,tapTime=0;
  const TAP_SECONDS=.14;
  function canSteer(){return active&&phase==="flight"&&state?.phase==="space"&&!paused}
  function resetControls(){screenTouches.clear();tapDirection=null;tapTime=0}
  function directionAt(clientX){
    const bounds=cv.getBoundingClientRect();
    return clientX<bounds.left+bounds.width/2?"left":"right";
  }
  function steerStart(e){
    if(!canSteer()||e.button>0)return;
    e.preventDefault();audio();
    const dir=directionAt(e.clientX);
    screenTouches.set(e.pointerId,dir);tapDirection=dir;tapTime=TAP_SECONDS;
    try{cv.setPointerCapture(e.pointerId)}catch(_){}
  }
  function steerMove(e){
    if(!screenTouches.has(e.pointerId)||!canSteer())return;
    e.preventDefault();
    const dir=directionAt(e.clientX);
    if(dir!==screenTouches.get(e.pointerId)){
      screenTouches.delete(e.pointerId);screenTouches.set(e.pointerId,dir);
      tapDirection=dir;tapTime=TAP_SECONDS;
    }
  }
  function steerEnd(e){
    if(!screenTouches.has(e.pointerId))return;
    screenTouches.delete(e.pointerId);
    if(e.type==="pointercancel"||e.type==="lostpointercapture"){tapDirection=null;tapTime=0}
  }
  function screenInput(i,dt){
    if(!canSteer())return i;
    const dir=screenTouches.size?Array.from(screenTouches.values()).at(-1):tapTime>0?tapDirection:null;
    tapTime=Math.max(0,tapTime-dt);
    return dir?{...i,left:dir==="left",right:dir==="right"}:i;
  }
  function refreshPower(s){
    const b=$("ascentPower"),inSpace=phase==="flight"&&s?.phase==="space",
      active=inSpace&&(s.fieldTime>0?"FIELD":s.laserTime>0?"LASER":null),using=!!active,
      banked=AscentCore.nextPower(s),ready=inSpace&&!!banked&&!using&&!paused;
    b.disabled=!ready;
    b.classList.toggle("powerReady",ready);b.classList.toggle("powerActive",!!using);
    const status=using?active+" ACTIVE · "+Math.ceil(active==="FIELD"?s.fieldTime:s.laserTime)+"s":banked?banked.toUpperCase()+" READY":"NO CHARGE";
    const e=$("ascentPowerStatus");if(e.textContent!==status)e.textContent=status;
  }
  function hideField(){refreshPower(null);laserSoundBeat=-1}
  // Short, enveloped voices feed the game's master mute. The pickup has a
  // rounded onset; a second, higher impact layer carries on phone speakers.
  function voice(type,from,to,peak,attack,length,delay=0){
    if(muted||!ac)return;
    const osc=ac.createOscillator(),amp=ac.createGain(),t=ac.currentTime+delay;
    osc.type=type;
    osc.frequency.setValueAtTime(from,t);
    osc.frequency.exponentialRampToValueAtTime(to,t+length*.58);
    amp.gain.setValueAtTime(0,t);
    amp.gain.linearRampToValueAtTime(peak,t+attack);
    amp.gain.exponentialRampToValueAtTime(.0001,t+length);
    amp.gain.linearRampToValueAtTime(0,t+length+.01);
    osc.connect(amp);amp.connect(masterGain);osc.start(t);osc.stop(t+length+.012);
  }
  function pickupSound(){
    voice("sine",390,440,.056,.019,.34);
    voice("sine",585,660,.021,.024,.29,.038);
  }
  function shieldThud(){
    voice("sine",158,57,.29,.004,.26);
    voice("triangle",310,108,.105,.003,.12);
  }
  let laserSoundBeat=-1;
  function laserSound(s){
    if(!(s?.laserTime>0)||s.phase!=="space"||paused){laserSoundBeat=-1;return}
    const beat=Math.floor((AscentCore.LASER_DURATION-s.laserTime)*5+1e-6);
    if(beat===laserSoundBeat)return;
    laserSoundBeat=beat;
    if(AscentCore.laserIntensity(s)>0){
      const weak=s.laserTime<1.1,volume=weak?.027:.048;
      voice("triangle",weak?500:710,weak?175:295,volume,.008,.155);
      voice("sine",1040,480,volume*.42,.015,.11);
    }
  }
  function usePowerup(){
    if(!canSteer())return false;
    const used=AscentCore.activatePower(state);if(!used)return false;
    audio();
    if(used==="field"){beep(330,0,.10);beep(660,.1,.15);beep(990,.23,.14)}
    else{laserSoundBeat=-1;laserSound(state)}
    refreshPower(state);
    return true;
  }

  const format=n=>Math.floor(n).toLocaleString("en-IE");
  const hudLabels=names=>document.querySelectorAll("#hud small").forEach((el,i)=>el.textContent=names[i]);
  function demoModel(t){
    // Time-compressed preview, not a scored flight.
    const demo=AscentCore.create(lvl,2718);
    demo.t=t;
    if(t<1.6){
      demo.phase=t<.2?"pad":"launch";demo.km=Math.max(0,(t-.2)/1.4*100);demo.speed=30;demo.burn=t>.2?1:0;return demo;
    }
    demo.phase="space";demo.stageTime=1.6;demo.spentBooster={x:245,y:AscentCore.SHIP_Y+30,at:1.6};demo.km=100+(t-1.6)*80;demo.scroll=(t-1.6)*100;demo.fuel=100;demo.x=245-37*Math.sin((t-1.6)*.85);demo.tilt=-12*Math.cos((t-1.6)*.85);demo.burn=0;demo.sideBurn=Math.cos((t-1.6)*.85)<0?1:-1;
    const r=AscentCore.random(382);
    for(const [x,y,size] of [[85,352,43],[311,331,26],[275,461,12],[118,220,16]]){
      const o={kind:"rock",x,y:y+(t-1.6)*(size<20?83:36),r:size,age:t,fast:size<20,vx:12,vy:size<20?360:190,phase:r()*6.28,spin:.2,points:Array.from({length:9},(_,i)=>[i*6.28/9,.78+r()*.22])};
      if(o.y<725)demo.hazards.push(o);
    }
    demo.pickups=[{kind:"cargo",x:153,y:400+(t-1.6)*32,r:15,age:t},{kind:"shield",x:332,y:345+(t-1.6)*32,r:15,age:t}];
    return demo;
  }
  function updateHud(s){
    const fg=activeSkin==="50s"?"#91f7df":activeSkin==="90s"?"#8df0df":"#5dff9b",red=activeSkin==="90s"?"#f08259":"#ff6557";
    const set=(id,v,ok=true)=>{const e=$(id);e.textContent=v;e.style.color=ok?fg:red};
    set("hAlt",format(s.km));set("hVy",Math.round(s.speed));set("hVx",s.cargo);set("hAng",s.shield+"/3",s.shield>0);if(s.shield===1)$("hAng").style.color="#ffc14d";set("hFuel",Math.floor(s.fuel),s.fuel>20);
    $("hAlt").classList.toggle("longDistance",s.km>=10000)
  }
  function setup(){
    phase="setup";showStation(false);hideField();playing=false;shown=true;exampleActive=false;career=null;challenge=null;release();setPause(false);
    if(!$("lobby").hidden)flightScreen();
    $("setup").hidden=false;$("ascentResult").hidden=true;$("pause").hidden=true;$("quit").hidden=true;$("snd").hidden=true;
    $("title").textContent="ASTEROIDS";$("msg").textContent="Deliver Californium-252 to Deep Space 1 at 5,000 km. Touch either side to steer.";
    $("challengeNote").hidden=true;demoControl.hidden=false;demoControl.setAttribute("aria-label","Asteroids launch and separation demonstration");
    for(const id of ["veh","size","sea","toggles","help"])$(id).hidden=true;
    $("lvl").hidden=false;for(const b of $("lvl").children)b.setAttribute("aria-pressed",b.dataset.l===lvl);
    $("go").textContent="LAUNCH";$("best").textContent="Each CF-252 = 100 pts on delivery. FIELD activates with POWER-UP.";$("demoBest").textContent=cargoBest()?"Best: "+format(cargoBest())+" PTS":"";
    $("demoBest").hidden=!demonstrated||!cargoBest();
    demo=demonstrated?4.5:demo;demoNeeds=true;demoState=demoModel(demo);updateHud(AscentCore.create(lvl));
    setThrusterSound(0);
  }
  function enter(){practice=false;active=true;document.documentElement.classList.add("ascentActive");hudLabels(ascentLabels);$("lft").setAttribute("aria-label","Steer left");$("rgt").setAttribute("aria-label","Steer right");setup()}
  function enterPractice(){
    practice=true;practiceWaiting=true;active=true;document.documentElement.classList.add("ascentActive");hudLabels(ascentLabels);
    $("lft").setAttribute("aria-label","Steer left");$("rgt").setAttribute("aria-label","Steer right");
    state=FlightSchool.ascentState();showStation(false);beginFlight();
  }
  function leave(){
    if(!active)return;
    active=false;practice=false;showStation(false);hideField();playing=false;phase="setup";state=null;document.documentElement.classList.remove("ascentActive");
    hudLabels(labels);$("lft").setAttribute("aria-label","Tilt left");$("rgt").setAttribute("aria-label","Tilt right");$("hAlt").classList.remove("longDistance");$("toggles").hidden=false;$("help").hidden=false;$("snd").hidden=false;$("ascentResult").hidden=true;
    demoControl.setAttribute("aria-label","Landing demonstration");$("setup").hidden=true;
    setThrusterSound(0);
  }
  function showStation(visible){
    $("stationReport").hidden=!visible;
    $("stationMenu").hidden=$("nextLeg").hidden=!visible;
    $("lft").hidden=$("rgt").hidden=active;
    $("ascentPower").hidden=!active||visible;
  }
  function saveDistance(){
    const score=Math.floor(state.km);
    newBest=score>localBest();
    if(newBest){
      store.set(poseKey(),JSON.stringify({km:score,x:state.x,tilt:state.tilt}));
      store.set(bestKey(),score);
    }
    return score;
  }
  function arrive(){
    phase="station";playing=false;shown=true;release();setPause(false);hideField();
    $("pause").hidden=$("snd").hidden=true;
    const distance=saveDistance(),previousBest=cargoBest(),best=state.score>previousBest;
    if(best)store.set(cargoKey(),state.score);
    if(typeof recordAscentLog==="function")recordAscentLog(state,true,Math.max(0,state.t-legStartTime));
    $("stationName").textContent="DEEP SPACE "+state.leg;
    $("stationLevel").textContent="LEVEL "+state.leg+" COMPLETE · "+format(distance)+" KM";
    $("stationScore").textContent=format(state.score)+" PTS";
    $("stationHits").textContent=format(state.impacts);
    $("stationPickups").textContent=format(state.delivered);
    $("stationBest").textContent=best?"NEW PERSONAL BEST":"BEST "+format(cargoBest())+" PTS";
    $("nextLeg").textContent="LAUNCH LEVEL "+(state.leg+1);
    showStation(true);
    $("nextLeg").focus?.({preventScroll:true});
  }
  function continueFlight(){
    if(!active||phase!=="station"||!AscentCore.nextLeg(state))return;
    showStation(false);
    beginFlight();
  }
  function start(){
    state=AscentCore.create(lvl,1+Math.floor(Math.random()*1e9));state.bestGhost=bestGhost();
    AscentCore.launch(state);
    beginFlight();
  }
  function beginFlight(){
    legStartTime=state.t;
    phase="flight";audio();document.activeElement?.blur();release();playing=true;shown=false;setPause(false);
    hideField();$("setup").hidden=true;$("ascentResult").hidden=true;$("pause").hidden=false;$("snd").hidden=false;
    newBest=false;updateHud(state);AscentArt.paint(cv,state,activeSkin);
  }
  function finish(){
    phase="exploding";hideField();playing=false;shown=true;release();setPause(false);$("pause").hidden=true;
    explode();const score=saveDistance();
    if(typeof recordAscentLog==="function")recordAscentLog(state,false,Math.max(0,state.t-legStartTime));
    $("ascentDistance").textContent=format(score)+" KM";$("ascentCause").textContent=crashTitles[state.crash]||"SHIP LOST!";
    $("ascentPersonal").textContent=format(state.score)+" PTS DELIVERED · "+(newBest?"NEW DISTANCE BEST":"BEST: "+format(localBest())+" KM");
    $("ascentResult").hidden=true;updateHud(state);
  }
  function tick(elapsed,dt,i){
    if(phase==="setup"){
      if(!demoWidth||!demoHeight)sizeDemo();
      if(demo<4.5){demo=Math.min(4.5,demo+elapsed);demoNeeds=true}
      if(demoNeeds||demoNeedsDraw){demoState=demoModel(demo);AscentArt.paint(example,demoState,activeSkin,{demo:true});demoNeeds=false;demoNeedsDraw=false}
      if(demo>=4.5){demonstrated=true;$("demoBest").hidden=!cargoBest()}
      if(exampleBackgroundDirty){AscentArt.paint(cv,AscentCore.create(lvl),activeSkin);exampleBackgroundDirty=false}
      return;
    }
    if(!state)return;
    if(phase==="flight"&&!paused){
      if(practice&&practiceWaiting){const steer=screenInput(i,0);if(!steer.left&&!steer.right){AscentArt.paint(cv,state,activeSkin);updateHud(state);refreshPower(state);return}practiceWaiting=false;}
      const previous=state.phase,oldHits=state.impacts,oldFired=state.fired,oldLaserHits=state.laserHits,oldRifts=state.riftCount,oldDock=state.dockTime||0;
      // Advance in bounded substeps so frame-rate drops do not slow the ascent disproportionately.
      state.pickupCue=false;let remaining=elapsed;while(remaining>1e-6&&state.phase!=="crash"){const sub=Math.min(1/60,remaining);AscentCore.step(state,screenInput(i,sub),sub);if(practice)state.fuel=100;remaining-=sub}
      if(previous!=="space"&&state.phase==="space"){beep(540,0,.1);beep(830,.13,.14)}
      if(previous==="space"&&state.phase==="docking")release();
      if(oldDock<AscentCore.CONTACT_TIME&&state.dockTime>=AscentCore.CONTACT_TIME)dockSound();
      if(state.delivered&&oldDock<AscentCore.CONTACT_TIME+1.1&&state.dockTime>=AscentCore.CONTACT_TIME+1.1){voice("sine",440,550,.055,.025,.22);voice("sine",660,880,.036,.025,.23,.09)}
      laserSound(state);
      if(practice&&FlightSchool.ascentTick(state)){phase="practiceDone";state.burn=state.sideBurn=0;hideField()}
      else if(state.phase==="docked")arrive();
      else if(state.phase==="crash")finish();
      else if(state.impacts>oldHits)shieldThud();
      if(state.pickupCue)pickupSound();
      if(state.riftCount>oldRifts){voice("sine",230,690,.055,.018,.27);voice("triangle",780,360,.034,.025,.28,.07)}
      if(state.fired>oldFired)beep(260,0,.08);
      if(state.laserHits>oldLaserHits)voice("triangle",520,220,.038,.006,.10);
    }
    if(phase==="exploding"||phase==="result"){
      state.crashAge=Math.min(3,state.crashAge+elapsed);
      if(phase==="exploding"&&state.crashAge>=1.35){phase="result";$("ascentResult").hidden=false}
    }
    setThrusterSound(Math.max(state.burn,state.reverseBurn||0,Math.abs(state.sideBurn)));
    AscentArt.paint(cv,state,activeSkin);updateHud(state);refreshPower(state);
  }
  function init(){
    $("ascentRetry").onclick=start;$("ascentMenu").onclick=home;
    $("nextLeg").onclick=continueFlight;$("stationMenu").onclick=home;
    $("ascentPower").onclick=usePowerup;
    cv.addEventListener("pointerdown",steerStart);
    cv.addEventListener("pointermove",steerMove);
    for(const ev of ["pointerup","pointercancel","lostpointercapture"])cv.addEventListener(ev,steerEnd);
    cv.addEventListener("contextmenu",e=>{if(active)e.preventDefault()});
  }
  return {get active(){return active},enter,enterPractice,leave,setup,start,tick,init,usePowerup,resetControls};
})();
