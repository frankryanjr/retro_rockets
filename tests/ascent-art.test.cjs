const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),Core=require("../dist/ascent-core.js");
const calls=[],rotations=[];
function canvas(){
  const c={width:400,height:700};
  const g={globalAlpha:1,moveTo(x,y){calls.push(["move",x,y])},lineTo(x,y){calls.push(["line",x,y])},fillText(text,x,y){calls.push(["text",text,x,y])},scale(a,b){calls.push(["scale",a,b])},translate(x,y){calls.push(["translate",x,y]);this.lastTranslate=[x,y]},rotate(a){rotations.push([...(this.lastTranslate||[]),a])},quadraticCurveTo(...args){calls.push(["quadratic",...args])},ellipse(x,y,rx,ry){calls.push(["ellipse",x,y,rx,ry])},createRadialGradient(){calls.push(["gradient"]);return {addColorStop(){}}},getTransform(){return {a:1}},createLinearGradient(){return {addColorStop(){}}}};
  c.getContext=()=>new Proxy(g,{get(t,k){return k in t?t[k]:(()=>{})},set(t,k,v){t[k]=v;return true}});
  return c;
}
const box={AscentCore:Core,document:{createElement:canvas}};
vm.createContext(box);vm.runInContext(fs.readFileSync(require.resolve("../dist/ascent-art.js"),"utf8")+'\nthis.art=AscentArt;',box);
for(const skin of ["50s","80s","90s"]){
  const q=Core.create();q.phase="launch";calls.length=0;box.art.paint(canvas(),q,skin);
  assert.equal(calls.filter(v=>v[0]==="scale"&&v[1]===Core.CRAFT_WIDTH&&v[2]===1).length,2);
  q.phase="space";q.km=980;q.t=10;q.stageTime=0;q.bestGhost={km:1000,x:150,tilt:9};q.fieldTime=4;q.pickups=[{kind:"field",x:60,y:300,r:17,age:0}];calls.length=0;box.art.paint(canvas(),q,skin);
  assert(calls.some(v=>v[0]==="ellipse"&&v[3]===Core.FIELD_RADIUS&&v[4]===Core.FIELD_RADIUS));
  assert(calls.some(v=>v[0]==="translate"&&v[1]===150&&v[2]===Core.ghostY(980,1000)));
  assert(calls.some(v=>v[0]==="text"&&v[1]==="FIELD"));
  assert(calls.some(v=>v[0]==="text"&&v[1].startsWith("BEST")));
  q.fieldTime=0;q.bestGhost=null;q.km=4000;q.stageTime=-10;q.phase="crash";q.crashMotion={x:7,y:-13,vx:50,vy:25};q.tilt=0;
  let previous=null;
  for(const time of [.1,.2,.3]){
    q.crashAge=time;calls.length=0;box.art.paint(canvas(),q,skin);
    const fragments=calls.filter((v,i)=>v[0]==="translate"&&calls[i+1]?.[0]==="scale"&&calls[i+1][1]===Core.CRAFT_WIDTH);
    // rotation is a mocked no-op; every original fragment is drawn in a scaled local frame.
    assert.equal(fragments.length,7);
    assert(calls.some(v=>v[0]==="ellipse"&&v[3]>15&&v[4]>15),"rounded gas shell must be visible");
    if(skin!=="80s")assert(calls.some(v=>v[0]==="gradient"),"rounded gas fades at the edges");
    const first=fragments[0];
    assert(Math.abs(first[1]-(50-19)*time)<1e-8);
    assert(Math.abs(first[2]-(-23+(25-142)*time))<1e-8);
    if(previous)assert(first[2]<previous[2]);previous=first;
  }
}
console.log("All three skins: slender stack, seven fragments with inherited linear momentum, rounded dispersing gas.");
for(const skin of ["50s","80s","90s"]){
  const q=Core.create();
  Object.assign(q,{phase:"space",km:4999.9,nextWave:Infinity,x:55});
  Core.step(q,{},1/60);
  for(let i=0;i<120;i++)Core.step(q,{},1/60);
  calls.length=0;box.art.paint(canvas(),q,skin);
  assert(calls.some(v=>v[1]==="DEEP SPACE 1"));
  assert(calls.some(v=>v[1]==="DS-1"));
  for(let i=0;i<300;i++)Core.step(q,{},1/60);
  assert(Core.nextLeg(q));calls.length=0;box.art.paint(canvas(),q,skin);
  assert(calls.some(v=>v[1]==="DS-1"));
  assert.equal(calls.filter(v=>v[0]==="scale"&&v[1]===Core.CRAFT_WIDTH).length,2,"one ship and one booster");
}

for(const skin of ["50s","80s","90s"]){
  const q=Core.create();
  Object.assign(q,{leg:2,phase:"space",km:5400,t:12,stageTime:0,x:200,
    hazards:[{kind:"wormhole",x:260,y:q.y,r:28,phase:0,age:0,spin:1.2}],
    pickups:[{kind:"cargo",x:60,y:300,r:16,age:0}]});
  calls.length=0;box.art.paint(canvas(),q,skin);
  assert(!calls.some(v=>v[0]==="text"&&v[1]==="CF-252"));
  assert(!calls.some(v=>v[0]==="ellipse"&&v[3]===Core.WELL_RADIUS));
  assert(calls.some(v=>v[0]==="ellipse"&&v[3]===42&&v[4]===42),"compact luminous disk");
  assert(calls.some(v=>v[0]==="gradient"),"diffuse galaxy core");
  assert(calls.some(v=>v[1]==="GRAVITY PULL"));
}

// The barrel has no lettering, halo or full bottom ellipse, but its band
// and outer base contour curve and the sprite's rotation advances with age.
for(const skin of ["50s","80s","90s"]){
  const q=Core.create();
  Object.assign(q,{leg:2,phase:"space",km:5400,t:12,stageTime:0,x:200,
    pickups:[{kind:"cargo",x:60,y:300,r:16,age:1}]});
  calls.length=0;rotations.length=0;box.art.paint(canvas(),q,skin);
  assert(!calls.some(v=>v[0]==="text"&&v[1]==="CF-252"));
  assert(!calls.some(v=>v[0]==="ellipse"&&v[1]===0&&v[2]===0&&v[3]===23));
  assert(!calls.some(v=>v[0]==="ellipse"&&v[1]===0&&v[2]===12&&v[3]===14));
  assert(calls.some(v=>v[0]==="quadratic"&&v[1]===0&&v[2]===-5&&v[3]===14&&v[4]===-12));
  assert(calls.some(v=>v[0]==="quadratic"&&v[1]===0&&v[2]===2&&v[3]===-14&&v[4]===-5));
  const first=rotations.find(v=>v[0]===60&&v[1]===300)[2];
  q.pickups[0].age=2;rotations.length=0;box.art.paint(canvas(),q,skin);
  const second=rotations.find(v=>v[0]===60&&v[1]===300)[2];
  assert(Math.abs(second-first)>1);
}
console.log("Cargo drum: no halo, lettering or interior base seam; curved red band and animated rotation in all three skins.");
for(const skin of ["50s","80s","90s"]){
  const q=Core.create();Object.assign(q,{leg:4,km:15100,phase:"space",t:12,stageTime:0,x:200,tilt:12,laserTime:4,
    hazards:[{kind:"ufo",variant:"twin",x:70,y:140,r:26,age:1,shootState:1,aimX:200,aimY:490,charge:.2,spread:[-.14,.14]}],
    pickups:[{kind:"laserPower",x:320,y:300,r:17,age:1}]});
  calls.length=0;box.art.paint(canvas(),q,skin);
  assert(calls.some(v=>v[0]==="text"&&v[1]==="LASER"));
  assert.equal(calls.filter(v=>v[0]==="ellipse"&&v[3]===4.5&&v[4]===4.5&&v[2]===26*.27).length,2,"raider has two emitters");
  const {x,y}=Core.laserOrigin(q);assert(calls.some((v,i)=>v[0]==="move"&&v[1]===x&&v[2]===y&&calls[i+1]?.[0]==="line"&&calls[i+1][1]===x&&calls[i+1][2]===0),"beam is vertical even when ship leans");
}
console.log("All skins: distinctive twin-shot raider, laser power icon and true vertical beam.");
for(const skin of ["50s","80s","90s"]){
  const q=Core.create();Object.assign(q,{leg:4,km:19999.99,phase:"space",nextWave:Infinity,cargo:3,t:10,stageTime:0});Core.step(q,{},1/60);
  calls.length=0;box.art.paint(canvas(),q,skin);assert(!calls.some(v=>v[1]==="DS-4"),"station starts outside frame");
  while(q.dockTime<1.35)Core.step(q,{},1/60);
  calls.length=0;box.art.paint(canvas(),q,skin);assert(calls.some(v=>v[0]==="translate"&&v[1]===200&&v[2]===Core.SHIP_Y+30+q.stationOffset));
  assert(calls.some(v=>v[1]==="STATION FLYBY"));
  while(q.dockTime<2.9)Core.step(q,{},1/60);calls.length=0;box.art.paint(canvas(),q,skin);assert(calls.some(v=>v[1]==="REVERSE THRUST"));
  while(q.dockTime<Core.CONTACT_TIME+.46)Core.step(q,{},1/60);calls.length=0;box.art.paint(canvas(),q,skin);
  assert(calls.some(v=>v[1]==="CF-252 TRANSFER"));assert(calls.some(v=>v[0]==="scale"&&v[1]===.48&&v[2]===.48));
  while(q.dockTime<Core.CONTACT_TIME+1.23)Core.step(q,{},1/60);calls.length=0;box.art.paint(canvas(),q,skin);
  assert(calls.some(v=>v[1]==="CF-252 DELIVERED ×3"));assert(calls.some(v=>v[1]==="+300 PTS"));
}
console.log("All skins: station scrolls in from above, reverse thrust and visible Cf-252 delivery confirmation.");
for(const skin of ["50s","80s","90s"]){
  const launch=Core.create();Core.launch(launch);calls.length=0;box.art.paint(canvas(),launch,skin);
  assert(!calls.some(v=>v[0]==="ellipse"&&v[3]>=9&&v[3]<=22&&v[4]>=5&&v[4]<=12),"no launch smoke puffs");
  while(launch.phase==="launch")Core.step(launch,{},1/60);
  for(let i=0;i<30;i++)Core.step(launch,{left:true},1/60);const pose=Core.spentBoosterPose(launch);
  calls.length=0;box.art.paint(canvas(),launch,skin);assert(calls.some(v=>v[0]==="translate"&&v[1]===pose.x&&v[2]===pose.y));
  assert(Math.abs(launch.x-pose.x)>50);
  const q=Core.create();Object.assign(q,{phase:"space",km:4999.99,cargo:1,nextWave:Infinity});Core.step(q,{},1/60);
  while(q.dockTime<Core.CONTACT_TIME+.46)Core.step(q,{},1/60);
  calls.length=0;box.art.paint(canvas(),q,skin);
  assert(calls.some(v=>v[0]==="translate"&&v[1]===200&&v[2]===q.y+30));
  assert(calls.some(v=>v[0]==="translate"&&v[1]===200&&v[2]===q.y));
}
console.log("All three skins: smoke-free exhaust, independent spent booster and moving dock alignment.");
for(const skin of ["50s","80s","90s"]){
  const q=Core.create();Object.assign(q,{leg:5,km:20100,phase:"space",t:12,stageTime:0,x:200,riftFlash:{fromX:60,toX:200,y:490,age:.2}});
  const rift={kind:"rift",x:103,y:280,r:54,age:.8,phase:1.4};q.hazards=[rift];
  calls.length=0;box.art.paint(canvas(),q,skin);const pts=Core.riftPoints(rift);
  assert(calls.some((v,i)=>v[0]==="move"&&v[1]===pts[0][0]&&v[2]===pts[0][1]&&calls[i+1]?.[0]==="line"&&calls[i+1][1]===pts[1][0]),"drawn filament follows contact geometry");
  assert(calls.some(v=>v[0]==="text"&&v[1].includes("SPACE RIFTS")));
  assert(calls.some(v=>v[0]==="ellipse"&&v[1]===60&&v[2]===490));assert(calls.some(v=>v[0]==="ellipse"&&v[1]===200&&v[2]===490));
}
console.log("All skins: visible frayed filament, synchronized collision geometry and local departure/arrival effects.");
// Changes in age deform the visible centreline and flowing threads, without
// changing altitude or teleport behaviour; each skin draws the same path.
for(const skin of ["50s","80s","90s"]){
  const q=Core.create();Object.assign(q,{leg:5,km:20100,phase:"space",t:12,stageTime:0,x:200});
  const o={kind:"rift",x:103,y:280,r:54,age:.8,phase:1.4};q.hazards=[o];
  const path=Core.riftPoints(o);assert(path.length>=30);o.age+=.5;const second=Core.riftPoints(o);
  assert(second.some(([x],i)=>Math.abs(x-path[i][0])>5));assert.equal(second[0][1],path[0][1]);assert.equal(second.at(-1)[1],path.at(-1)[1]);
  calls.length=0;box.art.paint(canvas(),q,skin);
  assert(calls.some((v,i)=>v[0]==="move"&&v[1]===second[0][0]&&v[2]===second[0][1]&&calls[i+1]?.[0]==="line"&&calls[i+1][1]===second[1][0]));
}
console.log("Flowing rift: travelling deformation, glow strands and visible contact centreline across all skins.");
