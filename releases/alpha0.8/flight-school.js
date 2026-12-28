/* Guided, unranked practice using the exact landing and Asteroids simulators.
   No practice flight enters the score, replay, Career or attempt pipelines. */
const FlightSchool=(()=>{
  const lessons=[
    {mission:"tower",prompt:"Hold THRUST to slow down.",success:"Nice work!"},
    {mission:"tower",prompt:"Hold LEFT to stop sliding.",success:"Nicely done!"},
    {mission:"tower",prompt:"Keep the numbers green.",success:"Looking good!"},
    {mission:"moon",prompt:"Tap THRUST to land softly.",success:"Landed!"},
    {mission:"tower",prompt:"Tap THRUST, then glide into the arms.",success:"Caught!"},
    {mission:"station",prompt:"Tap THRUST to move up.",success:"Docked!"},
    {mission:"asteroids",prompt:"Touch the left side to dodge.",success:"You're ready to fly!"}
  ];
  let session=null,previous=null,typed="",typedAt=0;
  const completed=()=>PilotLog.read(pilot).schoolLessons;
  const badge=()=>`patches/${activeSkin}/school-graduate.png`;
  const cueIds=["thr","lft","rgt","hVy","hVx","hAng","hAlt","ascentPower"];
  function updateTile(){
    const n=completed().length;
    $("schoolTile").innerHTML='<img src="'+badge()+'" alt=""><span><strong>'+(n===0?'START FLIGHT SCHOOL':'FLIGHT SCHOOL')+'</strong><small>'+(n===7?'Graduated · practise again':n===0?'Learn by flying':n+' / 7 complete · resume')+'</small></span>';
  }
  function show(){
    const done=completed(),next=lessons.findIndex((_,i)=>!done.includes(i));
    start(next<0?0:next);
  }
  function action(type,i){if(type==="start")start(Number(i));else if(type==="menu")exit();else show()}
  function cue(ids=[],direction=""){
    for(const id of cueIds)$(id).classList.toggle("schoolCue",ids.includes(id));
    const steer=$("schoolSteerCue");steer.hidden=!direction;
    steer.classList.toggle("right",direction==="right");
    steer.textContent=direction==="right"?"▶":"◀";
  }
  function prompt(t,ids=[],direction=""){
    if(typed!==t){
      typed=t;typedAt=0;
      $("schoolBriefText").textContent="";
      $("schoolLive").textContent=t;
    }
    cue(ids,direction);
  }
  function progress(){
    $("schoolBriefTitle").textContent="FLIGHT SCHOOL";
    $("schoolProgress").innerHTML=lessons.map((_,i)=>'<span class="'+(i===session.i&&!session.done?"current":completed().includes(i)?"passed":"")+'"></span>').join("");
    $("schoolProgress").setAttribute("aria-label","Exercise "+(session.i+1)+" of 7");
  }
  function update(dt){
    if(!session||paused)return;
    typedAt+=dt;
    const visible=typed.slice(0,Math.min(typed.length,Math.floor(typedAt*42)+1));
    if($("schoolBriefText").textContent!==visible)$("schoolBriefText").textContent=visible;
    $("schoolBrief").classList.toggle("typing",visible.length<typed.length);
    if(session.advance!==undefined){
      session.advance-=dt;
      if(session.advance<=0){
        const i=session.i,done=completed();
        const next=i<6?i+1:lessons.findIndex((_,j)=>!done.includes(j));
        if(next>=0){start(next);return true}else graduate();
      }
    }
  }
  function practiceState(i){
    const l=lessons[i],f=newFlight("booster","cadet",l.mission,l.mission==="moon"?"large":"",seeded(610+i));
    f.fuelBurnRate=0;f.wind=0;f.a=0;f.vx=0;f.vy=0;
    if(i<=2){f.x=170;f.y=-230;f.vy=i===0?38:i===2?32:0;f.vx=i===1?18:0;f.a=i===2?.28:0;}
    if(i===3){f.x=f.land.px;f.y=f.land.py-foot(f)-68;f.vy=19;f.legs=1;}
    if(i===4){f.x=CX;f.y=ARM_Y+VEH[f.v].pin-52;f.vy=5;}
    if(i===5){f.x=PORT.x;f.y=PORT.y+VEH[f.v].h/2+56;f.vy=0;}
    return f;
  }
  function start(i){
    if(!lessons[i])return;
    if(!session)previous={veh,lvl,tgt,sea,padSize,guides,ghostOn};
    else AsteroidsUI.leave();
    session={i,done:false,started:false,usedThrust:false,usedLeft:false,safe:0,phase:0,phaseAt:0,braking:i===3};
    typed="";typedAt=0;
    career=null;challenge=null;ghost=null;bits=[];close=0;endT=0;
    veh="booster";lvl="cadet";tgt=lessons[i].mission;guides=true;ghostOn=false;exampleActive=false;
    $("app").classList.toggle("schoolActive",true);
    $("setup").hidden=true;$("schoolResult").hidden=true;$("schoolBrief").hidden=false; $("schoolRetryActions").hidden=true;
    $("schoolBrief").classList.toggle("lower",i<=2||i===6);
    $("schoolBrief").classList.toggle("passed",false);
    progress();
    flightScreen();audio();release();setPause(false);
    playing=true;shown=true;flightElapsed=0;$("flightClock").hidden=true;$("pause").hidden=false;
    if(i===6){
      AsteroidsUI.enterPractice();prompt(lessons[i].prompt,[],"left");return;
    }
    s=practiceState(i);$("snd").hidden=false;draw();hud();
    const cues=[["thr","hVy"],["lft","hVx"],["thr","hVy","hAng"],["thr","hVy"],["thr","hVy"],["thr","hVy"]];
    prompt(lessons[i].prompt,cues[i]);
  }
  function landingCoach(f,i,inp){
    if(i===0)return prompt(lessons[i].prompt,["thr","hVy"]);
    if(i===1){
      if(session.usedLeft&&Math.abs(f.vx)<=8)return prompt("Let go.",["hAng"]);
      if(f.vx< -8)return prompt("Hold RIGHT, then let go.",["rgt","hVx"]);
      const keyboard=inp.left&&!inp.half&&!inp.thrust;
      return prompt(keyboard?"Hold LEFT and THRUST together.":lessons[i].prompt,["lft","hVx"]);
    }
    if(i===2){
      const ids=["hVy","hVx","hAng"];
      if(danger(f)==="FAST!"||!session.usedThrust)return prompt("Tap THRUST to slow down.",["thr",...ids]);
      return prompt("Keep the numbers green.",ids);
    }
    if(i===3||i===4){
      if(f.vy>15)session.braking=true;
      else if(f.vy<6)session.braking=false;
      return session.braking?prompt("Tap THRUST to slow down.",["thr","hVy"]):prompt(i===3?"Let the rocket settle.":"Glide into the arms.",["hAlt"]);
    }
    if(i===5){
      if(f.vy>-6)session.braking=true;
      else if(f.vy< -12)session.braking=false;
      return session.braking?prompt("Tap THRUST to move up.",["thr"]):prompt("Let go. Glide into the station.",["hVy"]);
    }
  }
  function evaluateLanding(f,i,state,dt,inp){
    state.usedThrust ||= !!inp.thrust && f.burn>0;
    state.usedLeft ||= !!inp.left && f.burn>0;
    if(i===0)return state.usedThrust&&f.vy<=10;
    if(i===1)return state.usedLeft&&Math.abs(f.vx)<=8&&Math.abs(f.a)<=Math.PI/20;
    if(i===2){state.safe=!danger(f)?state.safe+dt:0;return state.usedThrust&&state.safe>=1;}
    return f.state==="caught";
  }
  function tick(dt,inp){
    if(!session||session.i===6)return;
    if(!session.done&&!paused){
      if(!session.started){if(!(inp.thrust||inp.left||inp.right)){paintLanding();return}session.started=true;}
      step(s,inp,dt);
      if(legged(s)&&s.state==="fly")s.legs=Math.max(0,Math.min(1,(s.legs||0)+(height(s)<80?3:-3)*dt));
      if(s.state==="crash")complete(false,shortReason(s.why));
      else if(evaluateLanding(s,session.i,session,dt,inp))complete(true);
      else if(s.t>65)complete(false,"Try again.");
      else landingCoach(s,session.i,inp);
    }
    paintLanding();
    setThrusterSound(session.done||paused?0:s.burn);
  }
  function paintLanding(){
    draw();hud();
    // In the instrument exercise, safe values are green in every skin.
    if(session.i===2&&!session.done){
      const t=targetMotion(s),L=LVL[s.l],green="#72e6a3";
      if(s.vy-t.vy<=L.vy)$("hVy").style.color=green;
      if(Math.abs(s.vx-t.vx)<=L.vx)$("hVx").style.color=green;
      if(Math.abs(wrap(s.a-t.a))*180/Math.PI<=L.ang)$("hAng").style.color=green;
    }
  }
  function shortReason(r){
    if(/fast|hard|speed/i.test(r))return "Too fast. Try a little more thrust.";
    if(/drift|sideways|slid/i.test(r))return "Too far sideways. Try again.";
    if(/tilt|tipped/i.test(r))return "Keep the rocket upright.";
    return "Not quite. Try again.";
  }
  const rock=(x,y)=>({kind:"rock",x,y,r:29,vx:0,vy:130,phase:.4,spin:.6,age:0,points:Array.from({length:9},(_,j)=>[j*Math.PI*2/9,.8+(j%3)*.07]),hit:false,cleared:false});
  const pickup=(kind,x,y)=>({kind,x,y,r:17,vy:100,age:0,collected:false});
  function ascentState(){
    const f=AscentCore.create("cadet",616);
    Object.assign(f,{phase:"space",km:200,flightTime:0,x:200,y:AscentCore.SHIP_Y,nextWave:Infinity,stageTime:3,shield:3});
    f.hazards=[rock(f.x,f.y-230)];return f;
  }
  function ascentTick(f){
    if(!session||session.i!==6||session.done)return false;
    if(f.impacts||f.phase==="crash"){complete(false,"Dodge a little earlier.");return true}
    const elapsed=f.flightTime-session.phaseAt;
    if(elapsed>16){complete(false,"Try again.");return true}
    if(session.phase===0&&f.cleared>=1){
      session.phase=1;session.phaseAt=f.flightTime;f.pickups.push(pickup("cargo",f.x<200?Math.min(340,f.x+92):Math.max(60,f.x-92),f.y-235));
    }else if(session.phase===1&&f.cargo>=1){
      session.phase=2;session.phaseAt=f.flightTime;f.pickups.push(pickup("field",f.x,f.y-190));
    }else if(session.phase===2&&f.fieldCharge>0){
      session.phase=3;session.phaseAt=f.flightTime;f.hazards.push(rock(f.x,f.y-215));
    }else if(session.phase===3&&f.fieldTime>0&&f.fieldUseHits>0){complete(true);return true}
    if((session.phase===1||session.phase===2)&&!f.pickups.length&&elapsed>2){complete(false,"Missed it. Try again.");return true}
    if(session.phase===0){
      const h=f.hazards.find(h=>Math.abs(h.x-f.x)<65),dir=h&&f.x>h.x?"right":"left";
      prompt(h?"Touch the "+dir+" side to dodge.":"Good! Keep clear of the rock.",[],h?dir:"");
    }else if(session.phase===1||session.phase===2){
      const p=f.pickups[0],dir=p&&Math.abs(p.x-f.x)>14?(p.x<f.x?"left":"right"):"";
      prompt(session.phase===1?"Collect the yellow barrel.":"Collect the green power-up.",[],dir);
    }else if(session.phase===3){
      prompt(f.fieldTime>0?"Watch the field push it away.":"Tap POWER-UP!",f.fieldTime>0?[]:["ascentPower"]);
    }
    return false;
  }
  function complete(passed,reason){
    if(!session||session.done)return;
    session.done=true;session.passed=passed;
    playing=false;release();setPause(false);$("pause").hidden=true;setThrusterSound(0);
    if(session.i!==6)s.burn=0;
    if(passed){
      recordLog(PilotLog.schoolLesson(pilot,session.i));
      [523,659,784].forEach((f,i)=>chime(f,i*.13));
      $("schoolBrief").classList.toggle("passed",true);
      prompt(lessons[session.i].success);
      progress();session.advance=1.35;
    }else{
      prompt(reason||"Try again.");
      $("schoolRetryActions").hidden=false;
      $("schoolAgain").focus({preventScroll:true});
    }
  }
  function graduate(){
    session.advance=undefined;
    $("schoolBrief").hidden=true;
    $("schoolResultTitle").textContent="FLIGHT SCHOOL COMPLETE";
    $("schoolResultText").textContent="You're ready to fly!";
    $("schoolAward").src=badge();$("schoolAward").hidden=false;
    $("schoolResult").hidden=false;
    $("schoolExit").focus({preventScroll:true});
  }
  function restore(){
    if(!session)return;
    AsteroidsUI.leave();playing=false;release();setPause(false);setThrusterSound(0);
    cue();$("app").classList.toggle("schoolActive",false);
    $("schoolBrief").hidden=$("schoolResult").hidden=true;$("pause").hidden=true;
    ({veh,lvl,tgt,sea,padSize,guides,ghostOn}=previous);
    session=null;previous=null;exampleActive=false;typed="";
  }
  function exit(){restore();showPlay()}
  function init(){
    $("schoolExit").onclick=exit;$("schoolFailExit").onclick=exit;
    $("schoolAgain").onclick=()=>start(session.i);
  }
  return {lessons,get active(){return !!session},get exercise(){return session?.i},get passed(){return !!session?.passed},show,action,updateTile,init,update,tick,exit,ascentState,ascentTick,practiceState,evaluateLanding};
})();
