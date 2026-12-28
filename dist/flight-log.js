/* Device-local pilot log. Gameplay and rank data are independent of visual skin. */
const PilotLog=(()=>{
  const missions=["tower","sea","moon","mars","station","asteroid"];
  const levels=["cadet","pilot"];
  const patches=[
    ["first","First Flight","Complete your first landing, catch or docking.","play"],
    ["tower","Tower Certified","Catch your craft in the tower arms.","tower"],
    ["sea","Sea Legs","Land on the drone ship.","sea"],
    ["moon","Lunar Explorer","Land on the Moon.","moon"],
    ["mars","Martian Explorer","Land on Mars.","mars"],
    ["station","Rendezvous","Dock with the space station.","station"],
    ["asteroid","Rock Hopper","Land on the rotating asteroid.","asteroid"],
    ["precision","Precision Pilot","Earn all three stars on one landing mission.","star"],
    ["fumes","Running on Fumes","Land successfully with 5% fuel or less.","fuel"],
    ["all","All-Rounder","Complete all six landing missions on either difficulty.","board"],
    ["qualified","Pilot Qualified","Complete all six landing missions on Pilot difficulty.","career"],
    ["career","Career Commander","Complete all six Career missions.","career"],
    ["flawless","Flawless Career","Complete Career with all three lives.","star"],
    ["ace","Ace Pilot","Earn three stars on all six landing missions on Pilot difficulty.","board"],
    ["ds1","Deep Space Explorer","Dock at Deep Space 1.","rocket"],
    ["cargo","Cargo Runner","Deliver 10 CF-252 containers in total.","cargo"],
    ["untouchable","Untouchable","Dock at a Deep Space station without an impact on that leg.","career"],
    ["ds5","Beyond the Frontier","Dock at Deep Space 5.","orbit"]
  ].map(([id,name,description,icon])=>({id,name,description,icon}));
  const originalCount=patches.length;
  const existingMeta={"first":["Training","bronze"],"tower":["Mission mastery","bronze"],"sea":["Mission mastery","bronze"],"moon":["Mission mastery","bronze"],"mars":["Mission mastery","bronze"],"station":["Mission mastery","bronze"],"asteroid":["Mission mastery","bronze"],"precision":["Flight skills","silver"],"fumes":["Flight skills","silver"],"all":["Mission mastery","silver"],"qualified":["Mission mastery","gold"],"career":["Career","silver"],"flawless":["Career","gold"],"ace":["Mission mastery","platinum"],"ds1":["Deep Space","bronze"],"cargo":["Deep Space","silver"],"untouchable":["Deep Space","silver"],"ds5":["Deep Space","gold"]};
  for(const p of patches){[p.group,p.rarity]=existingMeta[p.id];p.secret=false}
  patches.push(...[{"id":"second-chance","name":"Second Chance","description":"Complete a landing mission immediately after crashing on that same mission and difficulty.","group":"Training","rarity":"bronze","secret":true},{"id":"booster-specialist","name":"Booster Specialist","description":"Successfully land a booster on three different missions.","group":"Training","rarity":"silver","secret":false},{"id":"orbiter-specialist","name":"Orbiter Specialist","description":"Successfully land an orbiter on three different missions.","group":"Training","rarity":"silver","secret":false},{"id":"solo","name":"Flying Solo","description":"Complete a single mission with guides and ghost switched off.","group":"Training","rarity":"silver","secret":false},{"id":"double-trouble","name":"Double Trouble","description":"Complete the same landing mission with both spacecraft.","group":"Training","rarity":"bronze","secret":false},{"id":"test-pilot","name":"Test Pilot","description":"Complete your first landing mission on Pilot difficulty.","group":"Training","rarity":"bronze","secret":false},{"id":"chopstick","name":"Chopstick Champion","description":"Achieve a three-star tower catch on Pilot difficulty.","group":"Mission mastery","rarity":"gold","secret":false},{"id":"perfect-storm","name":"Perfect Storm","description":"Land on the drone ship in stormy seas on Pilot difficulty.","group":"Mission mastery","rarity":"gold","secret":false},{"id":"small-step","name":"One Small Step","description":"Achieve a three-star landing on the Moon’s small pad.","group":"Mission mastery","rarity":"silver","secret":false},{"id":"red-veteran","name":"Red Planet Veteran","description":"Achieve a three-star landing on Mars’s small pad.","group":"Mission mastery","rarity":"silver","secret":false},{"id":"orbital-mechanic","name":"Orbital Mechanic","description":"Achieve a three-star space station docking on Pilot difficulty.","group":"Mission mastery","rarity":"gold","secret":false},{"id":"cosmic-cowboy","name":"Cosmic Cowboy","description":"Achieve a three-star landing on the asteroid’s small pad.","group":"Mission mastery","rarity":"silver","secret":false},{"id":"feather","name":"Feather Touch","description":"Land at less than half the maximum safe contact speed.","group":"Flight skills","rarity":"bronze","secret":false},{"id":"on-target","name":"Right on Target","description":"Land within the central 10% of the landing pad.","group":"Flight skills","rarity":"silver","secret":false},{"id":"fuel-miser","name":"Fuel Miser","description":"Complete a landing mission with at least 40% fuel remaining.","group":"Flight skills","rarity":"silver","secret":false},{"id":"clock","name":"Against the Clock","description":"Complete a timed landing: Tower 35s, Ship 45s, Moon 50s, Mars 45s, Station 40s, Asteroid 45s.","group":"Flight skills","rarity":"silver","secret":false},{"id":"golden-pair","name":"Golden Pair","description":"Earn three stars with both spacecraft on the same mission.","group":"Flight skills","rarity":"gold","secret":false},{"id":"cool-pressure","name":"Cool Under Pressure","description":"Keep the flight safety indicators safe for the final five seconds of a landing.","group":"Flight skills","rarity":"gold","secret":false},{"id":"never-give-up","name":"Never Give Up","description":"Complete Career with one life remaining.","group":"Career","rarity":"silver","secret":false},{"id":"golden-career","name":"Golden Career","description":"Earn three stars on every mission in one Career run.","group":"Career","rarity":"gold","secret":false},{"id":"odds","name":"Against All Odds","description":"Complete Pilot Career with one life remaining.","group":"Career","rarity":"platinum","secret":false},{"id":"race-clock","name":"Race Against Time","description":"Complete Career in 4 minutes of total flight time or less.","group":"Career","rarity":"gold","secret":false},{"id":"double-qualification","name":"Double Qualification","description":"Complete Career on both difficulties.","group":"Career","rarity":"gold","secret":false},{"id":"distinguished","name":"Distinguished Service","description":"Successfully complete five Career runs.","group":"Career","rarity":"platinum","secret":false},{"id":"ds3","name":"Into the Unknown","description":"Dock at Deep Space 3 (15,000 km).","group":"Deep Space","rarity":"silver","secret":false},{"id":"ds10","name":"Far Horizons","description":"Dock at Deep Space 10 (50,000 km).","group":"Deep Space","rarity":"platinum","secret":false},{"id":"courier","name":"Cosmic Courier","description":"Deliver five CF-252 containers to one station.","group":"Deep Space","rarity":"silver","secret":false},{"id":"haulier","name":"Interstellar Haulier","description":"Deliver 25 containers in a single expedition.","group":"Deep Space","rarity":"gold","secret":false},{"id":"freight-master","name":"Freight Master","description":"Deliver 100 CF-252 containers cumulatively.","group":"Deep Space","rarity":"platinum","secret":false},{"id":"pristine","name":"Pristine Voyage","description":"Complete three consecutive Deep Space legs without an impact in one expedition.","group":"Deep Space","rarity":"gold","secret":false},{"id":"gravity-defier","name":"Gravity Defier","description":"Thrust out of the gravitational pull of a wormhole.","group":"Space anomalies","rarity":"bronze","secret":false},{"id":"wormhole-wrangler","name":"Wormhole Wrangler","description":"Escape three different wormholes in a single Deep Space leg.","group":"Space anomalies","rarity":"gold","secret":false},{"id":"close-encounters","name":"Close Encounters","description":"Evade both projectiles of a twin-shot UFO attack without blocking or destroying them.","group":"Space anomalies","rarity":"silver","secret":false},{"id":"rift-rider","name":"Rift Rider","description":"Travel through your first filament.","group":"Space anomalies","rarity":"silver","secret":true},{"id":"laser-ace","name":"Laser Ace","description":"Destroy three hazards using a single laser power-up.","group":"Space anomalies","rarity":"gold","secret":false},{"id":"force-nature","name":"Force of Nature","description":"Repel five hazards using a single force field.","group":"Space anomalies","rarity":"gold","secret":false},{"id":"frequent-flyer","name":"Frequent Flyer","description":"Complete 10 successful flights, catches or dockings.","group":"Service","rarity":"bronze","secret":false},{"id":"space-veteran","name":"Space Veteran","description":"Complete 50 successful flights, catches or dockings.","group":"Service","rarity":"silver","secret":false},{"id":"centurion","name":"Centurion","description":"Complete 100 successful flights, catches or dockings.","group":"Service","rarity":"gold","secret":false},{"id":"flight-hours","name":"Flight Hours","description":"Accumulate one hour of logged flight time.","group":"Service","rarity":"silver","secret":false},{"id":"living-legend","name":"Living Legend","description":"Accumulate ten hours of logged flight time.","group":"Service","rarity":"platinum","secret":false},{"id":"master-flight","name":"Master of Flight","description":"Earn three stars with both spacecraft on all six landing missions on Pilot difficulty.","group":"Service","rarity":"platinum","secret":false}]);
  patches.push({id:"school-graduate",name:"Flight School Graduate",description:"Pass all seven Flight School exercises.",icon:"career",group:"Training",rarity:"silver",secret:false});
  const categories=['Training','Mission mastery','Flight skills','Career','Deep Space','Space anomalies','Service'];
  const newIds=new Set(patches.slice(originalCount).map(p=>p.id));
  const targetTimes={tower:35,sea:45,moon:50,mars:45,station:40,asteroid:45};
  const crafts=['booster','ship'];
  function award(l,id,condition){if(condition&&newIds.has(id)&&!l.medals.includes(id))l.medals.push(id)}
  function rememberCraft(l,m,level,craft,stars){
    if(!missions.includes(m)||!levels.includes(level)||!crafts.includes(craft))return;
    const k=m+':'+level+':'+craft;
    l.craftBests[k]=Math.max(l.craftBests[k]||1,Math.min(3,Number(stars)||0)+1);
  }
  const doneCraft=(l,m,craft,level)=>level?(l.craftBests[m+':'+level+':'+craft]||0):Math.max(...levels.map(v=>l.craftBests[m+':'+v+':'+craft]||0));
  function cumulative(l,u){
    const add=(id,yes)=>{if(yes)u.add(id)};
    add('school-graduate',l.schoolLessons.length===7);
    add('booster-specialist',missions.filter(m=>doneCraft(l,m,'booster')).length>=3);
    add('orbiter-specialist',missions.filter(m=>doneCraft(l,m,'ship')).length>=3);
    add('double-trouble',missions.some(m=>crafts.every(v=>doneCraft(l,m,v))));
    add('golden-pair',missions.some(m=>crafts.every(v=>doneCraft(l,m,v)>=4)));
    add('master-flight',missions.every(m=>crafts.every(v=>doneCraft(l,m,v,'pilot')>=4)));
    add('test-pilot',missions.some(m=>l.missions[m]?.pilot));
    add('double-qualification',l.careerCadet&&l.careerPilot);
    add('distinguished',l.careerRuns>=5);
    add('ds3',l.deepSpace>=3);add('ds10',l.deepSpace>=10);add('freight-master',l.cargo>=100);
    add('frequent-flyer',l.landings>=10);add('space-veteran',l.landings>=50);add('centurion',l.landings>=100);
    add('flight-hours',l.seconds>=3600);add('living-legend',l.seconds>=36000);
  }
  const validName=n=>typeof n==="string"&&/^[A-Z0-9][A-Z0-9_-]{2,17}$/.test(n)&&n!=="GUEST";
  const validMission=m=>missions.includes(m)||m==="career"||m==="asteroids";
  const number=n=>Number.isFinite(n)&&n>=0?n:0;
  const prefix=name=>name?"rr-local."+name+".":"";
  const key=name=>prefix(name)+"rr-flight-log-v1";
  function blank(){return {flights:0,landings:0,seconds:0,missions:{},precision:false,fumes:false,career:false,careerPilot:false,flawless:false,deepSpace:0,cargo:0,untouchable:false,friends:[],challenges:[],serial:0,medals:[],craftBests:{},careerRuns:0,careerCadet:false,lastLanding:null,schoolLessons:[]}}
  function read(name){let saved;try{saved=JSON.parse(store.get(key(name)))}catch{};const l=blank();if(!saved||typeof saved!=="object")return l;
    for(const k of ["flights","landings","seconds","deepSpace","cargo","serial","careerRuns"])l[k]=number(saved[k]);
    for(const k of ["precision","fumes","career","careerPilot","flawless","untouchable","careerCadet"])l[k]=saved[k]===true;
    for(const m of missions){const v=saved.missions?.[m];if(v)l.missions[m]={cadet:v.cadet===true,pilot:v.pilot===true,pilotPerfect:v.pilotPerfect===true}}
    l.schoolLessons=Array.isArray(saved.schoolLessons)?[...new Set(saved.schoolLessons.filter(n=>Number.isInteger(n)&&n>=0&&n<7))]:[];
    l.medals=Array.isArray(saved.medals)?[...new Set(saved.medals.filter(id=>newIds.has(id)))]:[];
    for(const m of missions)for(const level of levels)for(const craft of crafts){const k=m+':'+level+':'+craft,v=saved.craftBests?.[k];if(Number.isInteger(v)&&v>=1&&v<=4)l.craftBests[k]=v}
    if(saved.lastLanding&&missions.includes(saved.lastLanding.mission)&&levels.includes(saved.lastLanding.level))l.lastLanding={mission:saved.lastLanding.mission,level:saved.lastLanding.level,caught:saved.lastLanding.caught===true};
    l.friends=Array.isArray(saved.friends)?[...new Set(saved.friends.filter(validName))].filter(n=>n!==name).slice(0,40):[];
    l.challenges=Array.isArray(saved.challenges)?saved.challenges.filter(c=>c&&Number.isSafeInteger(c.id)&&validMission(c.mission)&&['overall',...levels].includes(c.level)&&Number.isSafeInteger(c.target)&&c.target>0&&c.target<=100000000&&(!c.friend||validName(c.friend))).slice(0,40).map(c=>({...c,achieved:number(c.achieved),completed:c.completed===true})):[];
    return l;
  }
  function write(name,l){store.set(key(name),JSON.stringify(l));return l}
  function unlocked(l){const all=missions.filter(m=>l.missions[m]?.cadet||l.missions[m]?.pilot),u=new Set(all);if(all.length||l.deepSpace>=1)u.add("first");if(l.precision)u.add("precision");if(l.fumes)u.add("fumes");if(all.length===6)u.add("all");if(missions.every(m=>l.missions[m]?.pilot))u.add("qualified");if(l.career)u.add("career");if(l.flawless)u.add("flawless");if(missions.every(m=>l.missions[m]?.pilotPerfect))u.add("ace");if(l.deepSpace>=1)u.add("ds1");if(l.deepSpace>=5)u.add("ds5");if(l.cargo>=10)u.add("cargo");if(l.untouchable)u.add("untouchable");for(const id of l.medals)u.add(id);cumulative(l,u);return u}
  function rank(l){const count=missions.filter(m=>l.missions[m]?.cadet||l.missions[m]?.pilot).length;return l.careerPilot?"FLIGHT DIRECTOR":l.career?"COMMANDER":count===6?"CAPTAIN":count>=3?"LIEUTENANT":(count||l.deepSpace>=1)?"FLIGHT OFFICER":"RECRUIT"}
  function setMission(l,m,level,stars=0){if(!missions.includes(m)||!levels.includes(level))return;const r=l.missions[m]??={};r[level]=true;if(stars===3){l.precision=true;if(level==="pilot")r.pilotPerfect=true}}
  function updateChallenges(l,m,level,score){if(score<=0)return;for(const c of l.challenges)if(!c.completed&&c.mission===m&&(c.level==="overall"||c.level===level)){c.achieved=Math.max(c.achieved||0,score);c.completed=c.achieved>=c.target}}
  function mutate(name,fn){const l=read(name),before=unlocked(l);fn(l);write(name,l);return [...unlocked(l)].filter(k=>!before.has(k))}
  function landing(name,{mission,level,caught,stars,fuel,seconds,score,craft,option,guidesOff,ghostOff,solo,contactSpeed,contactOffset,safeSeconds}){return mutate(name,l=>{
    l.flights++;l.seconds+=number(seconds);
    if(caught){
      l.landings++;setMission(l,mission,level,stars);rememberCraft(l,mission,level,craft,stars);
      if(Number.isFinite(fuel)&&fuel>=0&&fuel<=.05)l.fumes=true;
      award(l,'second-chance',l.lastLanding?.mission===mission&&l.lastLanding?.level===level&&!l.lastLanding.caught);
      award(l,'solo',solo===true&&guidesOff===true&&ghostOff===true);
      award(l,'chopstick',mission==='tower'&&level==='pilot'&&stars===3);
      award(l,'perfect-storm',mission==='sea'&&level==='pilot'&&option==='stormy');
      award(l,'small-step',mission==='moon'&&option==='small'&&stars===3);
      award(l,'red-veteran',mission==='mars'&&option==='small'&&stars===3);
      award(l,'orbital-mechanic',mission==='station'&&level==='pilot'&&stars===3);
      award(l,'cosmic-cowboy',mission==='asteroid'&&option==='small'&&stars===3);
      award(l,'feather',Number.isFinite(contactSpeed)&&contactSpeed>=0&&contactSpeed<.5);
      award(l,'on-target',['sea','moon','mars','asteroid'].includes(mission)&&Number.isFinite(contactOffset)&&contactOffset>=0&&contactOffset<=.10);
      award(l,'fuel-miser',Number.isFinite(fuel)&&fuel>=.4);
      award(l,'clock',Number.isFinite(seconds)&&seconds>0&&seconds<=targetTimes[mission]);
      award(l,'cool-pressure',Number.isFinite(safeSeconds)&&safeSeconds>=5-1e-6);
      updateChallenges(l,mission,level,number(score))
    }
    l.lastLanding={mission,level,caught:!!caught};
  })}
  function career(name,{complete,lives,level,score,seconds,starsAll}){return mutate(name,l=>{if(complete){l.career=true;l.careerRuns++;if(level==='pilot')l.careerPilot=true;if(level==='cadet')l.careerCadet=true;if(lives===3)l.flawless=true;
    award(l,'never-give-up',lives===1);award(l,'odds',lives===1&&level==='pilot');award(l,'golden-career',starsAll===true);
    award(l,'race-clock',Number.isFinite(seconds)&&seconds>0&&seconds<=240)
  }updateChallenges(l,'career',level,number(score))})}
  function ascent(name,{docked,leg,delivered,impacts,seconds,score,level,cleanStreak,wellsEscaped,twinDodges,riftCount,laserMax,fieldMax}){return mutate(name,l=>{
    l.flights++;l.seconds+=number(seconds);l.lastLanding=null;
    award(l,'gravity-defier',wellsEscaped>=1);award(l,'wormhole-wrangler',wellsEscaped>=3);award(l,'close-encounters',twinDodges>=1);
    award(l,'rift-rider',riftCount>=1);award(l,'laser-ace',laserMax>=3);award(l,'force-nature',fieldMax>=5);
    if(docked){l.landings++;l.deepSpace=Math.max(l.deepSpace,number(leg));l.cargo+=number(delivered);if(impacts===0)l.untouchable=true;
      award(l,'courier',delivered>=5);award(l,'haulier',score>=2500);award(l,'pristine',cleanStreak>=3);
      updateChallenges(l,'asteroids',level,number(score))}
  })}
  // Only award facts which can actually be established from existing nonzero best records.
  function importHistory(name,records){return mutate(name,l=>{for(const r of records){if(missions.includes(r.mission)){setMission(l,r.mission,r.level,r.stars||0);rememberCraft(l,r.mission,r.level,r.craft,r.stars||0);
    award(l,'chopstick',r.mission==='tower'&&r.level==='pilot'&&r.stars===3);
    award(l,'perfect-storm',r.mission==='sea'&&r.level==='pilot'&&r.option==='stormy');
    award(l,'small-step',r.mission==='moon'&&r.option==='small'&&r.stars===3);
    award(l,'red-veteran',r.mission==='mars'&&r.option==='small'&&r.stars===3);
    award(l,'orbital-mechanic',r.mission==='station'&&r.level==='pilot'&&r.stars===3);
    award(l,'cosmic-cowboy',r.mission==='asteroid'&&r.option==='small'&&r.stars===3)
  }else if(r.mission==='career'&&r.complete){l.career=true;if(r.level==='pilot')l.careerPilot=true;if(r.level==='cadet')l.careerCadet=true;if(r.flawless)l.flawless=true}else if(r.mission==='asteroids'&&r.cargo>0){l.deepSpace=Math.max(l.deepSpace,1);l.cargo=Math.max(l.cargo,Math.floor(r.cargo/100));award(l,'haulier',r.cargo>=2500)}}})}
  function addFriend(name,friend){friend=String(friend).trim().toUpperCase();const l=read(name);if(!validName(friend)||friend===name)return "Enter a valid callsign other than your own.";if(l.friends.includes(friend))return "Already in your friends list.";if(l.friends.length>=40)return "Friends list is full.";l.friends.push(friend);write(name,l);return ""}
  function removeFriend(name,friend){const l=read(name);l.friends=l.friends.filter(n=>n!==friend);write(name,l)}
  function addChallenge(name,{mission,level,target,friend=""}){friend=String(friend).trim().toUpperCase();const l=read(name);if(!validMission(mission)||!['overall',...levels].includes(level)||!Number.isSafeInteger(target)||target<1||target>100000000||friend&&!validName(friend))return "Enter a valid mission, difficulty, score and optional callsign.";if(l.challenges.length>=40)return "Remove an older challenge first.";l.challenges.unshift({id:++l.serial,mission,level,target,friend,achieved:0,completed:false});write(name,l);return ""}
  function removeChallenge(name,id){const l=read(name);l.challenges=l.challenges.filter(c=>c.id!==id);write(name,l)}
  function schoolLesson(name,n){if(!Number.isInteger(n)||n<0||n>=7)return [];return mutate(name,l=>{if(!l.schoolLessons.includes(n))l.schoolLessons.push(n)})}
  return {patches,categories,missions,read,unlocked,rank,schoolLesson,landing,career,ascent,importHistory,addFriend,removeFriend,addChallenge,removeChallenge};
})();
if(typeof module!=="undefined")module.exports=PilotLog;
