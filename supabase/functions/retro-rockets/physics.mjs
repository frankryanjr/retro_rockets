// Generated from the unchanged browser physics core. Keep in sync on any future physics change.
const W=400,H=700,GROUND=660,ARM_Y=300,CX=270,TOWER_X=320,TOWER_TOP=190;
const VEH={booster:{h:110,w:9,pin:44},ship:{h:88,w:11,pin:26}};
const LVL={cadet:{tol:26,vy:28,vx:14,ang:10,fuel:24,wind:0,level:true},
           pilot:{tol:23,vy:24,vx:12,ang:9,fuel:20,wind:1,level:true}};
const PHYS={tower:{g:14,t:34,extra:16,lo:-500,wide:720},sea:{g:14,t:34,extra:16,wide:1150},
            moon:{g:5,t:18,extra:30,wide:1600},mars:{g:8,t:24,extra:30,wide:1600},
            station:{g:3,t:11,extra:45,wide:1150},asteroid:{g:4,t:16,extra:35,wide:1150}};
const DECK_X=790,DECK_HALF=62,DECK_Y=628;
const SEA={calm:{heave:1.5,sway:3,roll:.008,gust:0,mult:1,wave:2},
           choppy:{heave:6,sway:10,roll:.045,gust:.8,mult:1.25,wave:6},
           stormy:{heave:11,sway:15,roll:.09,gust:1.6,mult:1.5,wave:13}};
const PORT={x:870,y:240};
const ISS=(()=>{ // [left,top,right,bottom]; spine centre is 540, docking port is at the bottom (642)
  const wings=[],radiators=[];
  for(const [a,b] of[[95,190],[225,318],[752,847],[882,975]])wings.push([a,32,b,315],[a,365,b,648]);
  for(const a of[360,397,430,620,653,686])radiators.push([a,367,a+30,516]);
  return {wings,radiators,truss:[128,325,952,357],
    modules:[[530,195,550,217],[450,217,613,253],[524,253,556,268],[525,268,556,325],[528,325,554,390],[533,390,548,410],
             [525,410,556,480],[532,480,548,500],[524,500,556,590],[423,535,470,562],[470,540,610,557],[610,535,655,562],
             [533,590,548,630],[512,630,570,642],[375,212,430,238],[352,208,376,218]]};
})();
const issX=px=>PORT.x+(px-540)*.34, issY=py=>PORT.y+(py-642)*.34;
const ROCK={x:850,y:720,r:150,spin:.05};
const surf=s=>s.m==="mars"||s.m==="moon";
const legged=s=>s.m!=="tower"&&s.m!=="station";
const legSpan=v=>VEH[v].w+20;
const foot=s=>VEH[s.v].h/2+8;
const footPos=s=>({x:s.x-Math.sin(s.a)*foot(s),y:s.y+Math.cos(s.a)*foot(s)});
const nosePos=s=>({x:s.x+Math.sin(s.a)*VEH[s.v].h/2,y:s.y-Math.cos(s.a)*VEH[s.v].h/2});
const pinPos=s=>({x:s.x+Math.sin(s.a)*VEH[s.v].pin,y:s.y-Math.cos(s.a)*VEH[s.v].pin});
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function seeded(n){return()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}

/* ---- scenery that the physics depends on ---- */
function deck(s){
  const S=SEA[s.sea],t=s.t+s.phase;
  return {x:DECK_X+S.sway*Math.sin(.55*t),vx:S.sway*.55*Math.cos(.55*t),
          y:DECK_Y+S.heave*Math.sin(1.25*t),vy:S.heave*1.25*Math.cos(1.25*t),a:S.roll*Math.sin(.95*t+2)};
}
const deckAt=(d,x)=>d.y+Math.tan(d.a)*(x-d.x);
function makeLand(v,pad,r,wide){
  const half=pad==="small"?legSpan(v)+15:80,px=700+r()*650,h=[];
  let y=590;
  for(let x=-240;x<=wide+240;x+=40){y=Math.max(520,Math.min(662,y+(r()-.5)*75));h.push([x,y])}
  const py=575+r()*55,a=px-half,b=px+half;
  const pts=h.filter(q=>q[0]<a-30||q[0]>b+30);
  pts.push([a,py],[b,py]);pts.sort((m,n)=>m[0]-n[0]);
  return {pts,px,py,half};
}
function groundY(s,x){
  const p=s.land.pts;
  for(let i=1;i<p.length;i++)if(x<=p[i][0]){const [x0,y0]=p[i-1],[x1,y1]=p[i];return y0+(y1-y0)*(x-x0)/(x1-x0)}
  return p[p.length-1][1];
}
// asteroid: six flat pads, a sixth of a turn apart, on a lumpy spinning rock
const spinAt=s=>s.phase+ROCK.spin*s.t;
const padHalf=s=>legSpan(s.v)+(s.pad==="small"?14:28);
function rockRadius(s,local){
  const d=wrap(local*6)/6;
  if(Math.abs(d)*ROCK.r<=padHalf(s))return ROCK.r;
  return ROCK.r+5*Math.sin(local*11)+4*Math.sin(local*23);
}
function topPad(s){ // the pad nearest the top
  const a=wrap(spinAt(s)*6)/6;
  return {a,x:ROCK.x+ROCK.r*Math.sin(a),y:ROCK.y-ROCK.r*Math.cos(a)};
}
function targetMotion(s){ // how the landing spot is moving and tilted
  if(s.m==="sea"){const d=deck(s);return {vx:d.vx,vy:d.vy,a:0}}
  if(s.m==="asteroid"){const p=topPad(s),k=ROCK.spin*ROCK.r;return {vx:k*Math.cos(p.a),vy:k*Math.sin(p.a),a:p.a}}
  return {vx:0,vy:0,a:0};
}
const height=s=>{
  if(surf(s)){const f=footPos(s);return groundY(s,f.x)-f.y}
  if(s.m==="sea"){const f=footPos(s);return deckAt(deck(s),f.x)-f.y}
  if(s.m==="asteroid"){const f=footPos(s);return Math.hypot(f.x-ROCK.x,f.y-ROCK.y)-ROCK.r}
  if(s.m==="station")return nosePos(s).y-PORT.y;
  return ARM_Y-pinPos(s).y;
};

const windNow=s=>s.wind*Math.sin(.35*s.t+1)+(s.m==="sea"?SEA[s.sea].gust*Math.sin(1.1*s.t+s.phase):0);

/* ---- a flight ---- */
function newFlight(v,l,m="tower",opt="",r=Math.random,rules=2){
  const sea=m==="sea"&&opt?opt:"calm",pad=m!=="sea"&&opt?opt:"large";
  const L=LVL[l],P=PHYS[m],tank=L.fuel+P.extra;
  const s={v,l,m,sea,pad,tank,land:null,phase:r()*20,x:55+r()*45,y:80+r()*30,vx:14+r()*12,vy:6,a:(r()-.5)*.3,
    fuel:tank,fuelBurnRate:rules===1?1:2,t:0,wind:m==="moon"||m==="station"||m==="asteroid"?0:(r()<.5?-1:1)*L.wind*(.5+r()*.5),state:"fly",why:"",score:0,stars:null,burn:0};
  if(m==="moon"||m==="mars")s.land=makeLand(v,pad,r,P.wide);
  if(m==="station"){s.y=470+r()*40;s.vy=-6}
  if(m==="asteroid")s.y=200+r()*60;
  return s;
}
function hull(s){
  const {h,w}=VEH[s.v],c=Math.cos(s.a),n=Math.sin(s.a),pts=[];
  for(const dx of[-w,w])for(const dy of[-h/2,-h/4,0,h/4,h/2])pts.push({x:s.x+dx*c-dy*n,y:s.y+dx*n+dy*c});
  return pts;
}
// i: left, right, thrust (full power), half (side buttons: half power)
function step(s,i,dt){
  if(s.state!=="fly")return s;
  const L=LVL[s.l],P=PHYS[s.m];
  const turn=(i.right?1:0)-(i.left?1:0);
  // cadet settles upright, or square to the asteroid's surface when close to it
  const lean=s.m==="asteroid"&&height(s)<150?Math.atan2(s.x-ROCK.x,ROCK.y-s.y):0;
  if(turn)s.a+=turn*.9*dt; else if(L.level)s.a-=Math.sign(s.a-lean)*Math.min(Math.abs(s.a-lean),(s.l==="cadet"?.5:.2)*dt);
  s.a=Math.max(-1.2,Math.min(1.2,s.a));
  s.burn=s.fuel>0?(i.thrust?1:i.half?.5:0):0;
  let ax=windNow(s),ay=P.g;
  if(s.burn){ax+=Math.sin(s.a)*P.t*s.burn;ay-=Math.cos(s.a)*P.t*s.burn;s.fuel=Math.max(0,s.fuel-dt*s.burn*s.fuelBurnRate)}
  const wasPin=pinPos(s).y,wasNose=nosePos(s).y;
  s.vx+=ax*dt;s.vy+=ay*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.t+=dt;
  const lo=(P.lo||0)+14;if(s.x<lo){s.x=lo;s.vx=0} if(s.x>P.wide-14){s.x=P.wide-14;s.vx=0}
  if(s.y<-900){s.y=-900;s.vy=Math.max(0,s.vy)}
  const pts=hull(s);
  if(s.m==="sea")return seaTouch(s,pts);
  if(surf(s))return landTouch(s,pts);
  if(s.m==="station")return dockTouch(s,pts,wasNose);
  if(s.m==="asteroid")return rockTouch(s,pts);
  if(pts.some(q=>q.x>=TOWER_X&&q.x<=TOWER_X+30&&q.y>=TOWER_TOP))return end(s,"You hit the tower.");
  const p=pinPos(s);
  if(wasPin<ARM_Y&&p.y>=ARM_Y){
    const off=Math.abs(p.x-CX),deg=Math.abs(s.a)*180/Math.PI;
    if(off<=L.tol){
      if(s.vy>L.vy)return end(s,"Came down too fast. The arms buckled.");
      if(Math.abs(s.vx)>L.vx)return end(s,"Too much sideways drift.");
      if(deg>L.ang)return end(s,"Tilted too far to seat on the arms.");
      win(s,s.vy/L.vy,off/L.tol,deg/L.ang,1);
      s.a=0;s.x=p.x;s.y=ARM_Y+VEH[s.v].pin;return s;
    }
    if(off<L.tol+28)return end(s,"Clipped the end of an arm.");
  }
  if(pts.some(q=>q.y>=GROUND))return end(s,s.fuel<=0?"Out of fuel.":"Hit the ground.");
  return s;
}
// speed, off and tilt are fractions of the allowed limit (0 is perfect)
function win(s,speed,off,tilt,mult){
  const soft=Math.max(0,speed),fuel=s.fuel/s.tank;
  s.state="caught";s.burn=0;s.vx=s.vy=0;
  s.stars={soft:soft<=.5,centred:off<=.35,fuel:fuel>=.35};
  s.score=Math.round((500+(1-soft)*150+(1-off)*150+(1-tilt)*100+fuel*100)*(s.l==="pilot"?2:1)*mult);
}
function seaTouch(s,pts){
  const L=LVL[s.l],d=deck(s),f=footPos(s),off=f.x-d.x;
  if(f.y>=deckAt(d,f.x)){
    if(Math.abs(off)<=DECK_HALF-VEH[s.v].w){
      const vy=s.vy-d.vy,vx=Math.abs(s.vx-d.vx),deg=Math.abs(s.a)*180/Math.PI;
      if(f.y-deckAt(d,f.x)>14)return end(s,"Hit the side of the drone ship.");
      if(vy>L.vy)return end(s,"Hit the deck too hard.");
      if(vx>L.vx)return end(s,"Slid off. Too much drift.");
      if(deg>L.ang)return end(s,"Tipped over on the deck.");
      win(s,vy/L.vy,Math.abs(off)/DECK_HALF,deg/L.ang,SEA[s.sea].mult);
      s.off=off;ride(s);return s;
    }
    if(Math.abs(off)<=DECK_HALF+VEH[s.v].w&&f.y<d.y+20)return end(s,"Clipped the edge of the deck.");
  }
  if(pts.some(q=>q.y>=GROUND))return end(s,s.fuel<=0?"Out of fuel.":"Splashed into the sea.");
  return s;
}
function landTouch(s,pts){
  const L=LVL[s.l],f=footPos(s),span=legSpan(s.v),c=Math.cos(s.a),n=Math.sin(s.a);
  const base=[-1,-.5,0,.5,1].map(k=>({x:f.x+k*span*c,y:f.y+k*span*n}));
  if(!base.concat(pts).some(q=>q.y>=groundY(s,q.x)))return s;
  const off=f.x-s.land.px,room=s.land.half-span;
  if(Math.abs(off)<=room&&f.y>=s.land.py-12&&f.y<=s.land.py+14){
    const deg=Math.abs(s.a)*180/Math.PI;
    if(s.vy>L.vy)return end(s,"Touched down too hard.");
    if(Math.abs(s.vx)>L.vx)return end(s,"Too much sideways drift.");
    if(deg>L.ang)return end(s,"Tipped over on the pad.");
    win(s,s.vy/L.vy,Math.abs(off)/s.land.half,deg/L.ang,s.pad==="small"?1.6:1.2);
    s.a=0;s.x=f.x;s.y=s.land.py-foot(s);return s;
  }
  if(Math.abs(off)<s.land.half+span)return end(s,"Missed the edge of the pad.");
  return end(s,s.fuel<=0?"Out of fuel.":s.m==="moon"?"Hit the moon rocks.":"Hit the Martian rocks.");
}
function dockTouch(s,pts,wasNose){
  const L=LVL[s.l],n=nosePos(s);
  if(wasNose>PORT.y&&n.y<=PORT.y){
    const off=Math.abs(n.x-PORT.x),up=-s.vy,deg=Math.abs(s.a)*180/Math.PI,max=L.vy*.6;
    if(off<=L.tol){
      if(up>max)return end(s,"Rammed the docking port.");
      if(Math.abs(s.vx)>L.vx)return end(s,"Too much sideways drift.");
      if(deg>L.ang)return end(s,"Docked at a bad angle.");
      win(s,up/max,off/L.tol,deg/L.ang,1.4);
      s.a=0;s.x=n.x;s.y=PORT.y+VEH[s.v].h/2;return s;
    }
    if(off<L.tol+30)return end(s,"Clipped the docking collar.");
  }
  // station body and the two solar wings
  const parts=[...ISS.wings,...ISS.radiators,ISS.truss,...ISS.modules];
  const solid=q=>q.y<PORT.y-3&&parts.some(([a,b,c,d])=>q.x>=issX(a)&&q.x<=issX(c)&&q.y>=issY(b)&&q.y<=issY(d));
  if(pts.some(solid))return end(s,"Hit the station.");
  if(s.y>GROUND+20)return end(s,"Fell back towards Earth.");
  return s;
}
function rockTouch(s,pts){
  const L=LVL[s.l],f=footPos(s),span=legSpan(s.v),c=Math.cos(s.a),n=Math.sin(s.a);
  const inside=q=>{const a=Math.atan2(q.x-ROCK.x,ROCK.y-q.y);return Math.hypot(q.x-ROCK.x,q.y-ROCK.y)<=rockRadius(s,a-spinAt(s))};
  const base=[-1,-.5,0,.5,1].map(k=>({x:f.x+k*span*c,y:f.y+k*span*n}));
  if(base.concat(pts).some(inside)){
    const at=Math.atan2(f.x-ROCK.x,ROCK.y-f.y),off=wrap((at-spinAt(s))*6)/6*ROCK.r,room=padHalf(s)-span*.6;
    if(Math.abs(off)<=room&&Math.hypot(f.x-ROCK.x,f.y-ROCK.y)>ROCK.r-14){
      const k=ROCK.spin*ROCK.r,vy=s.vy-k*Math.sin(at),vx=Math.abs(s.vx-k*Math.cos(at)),deg=Math.abs(wrap(s.a-at))*180/Math.PI,max=L.ang+8;
      if(vy>L.vy)return end(s,"Touched down too hard.");
      if(vx>L.vx*1.3)return end(s,"Slid off the spinning rock.");
      if(deg>max)return end(s,"Tipped over. Match the pad's tilt.");
      win(s,vy/L.vy,Math.abs(off)/padHalf(s),deg/max,s.pad==="small"?1.8:1.5);
      s.off=at-spinAt(s);ride(s);return s;
    }
    return end(s,"Hit the asteroid.");
  }
  if(s.y>H+30)return end(s,"Lost in space.");
  return s;
}
function ride(s){ // a landed rocket moves with whatever it stands on
  if(s.m==="sea"){
    const d=deck(s);s.a=d.a;const x=d.x+s.off,y=deckAt(d,x);
    s.x=x+Math.sin(s.a)*foot(s);s.y=y-Math.cos(s.a)*foot(s);
  }else if(s.m==="asteroid"){
    const a=s.off+spinAt(s),k=ROCK.r+foot(s);s.a=wrap(a);
    s.x=ROCK.x+Math.sin(a)*k;s.y=ROCK.y-Math.cos(a)*k;
  }
}
function danger(s){
  const L=LVL[s.l],t=targetMotion(s),station=s.m==="station";
  if(station?-s.vy>L.vy*.6:s.vy-t.vy>L.vy)return"FAST!";
  if(Math.abs(s.vx-t.vx)>L.vx*(s.m==="asteroid"?1.3:1))return"DRIFTING!";
  if(Math.abs(wrap(s.a-t.a))*180/Math.PI>L.ang+(s.m==="asteroid"?8:0))return"TILTED!";
  return"";
}
function end(s,why){s.state="crash";s.why=why;s.burn=0;return s}
export {newFlight, step, seeded, legged, height};
