/* Original Canvas scenery and sprites for the Asteroids mission.
   Uses the same 50s printed, 80s vector and 90s pixel treatments as the game. */
const AscentArt=(()=>{
  const {W,H,SHIP_Y,CRAFT_WIDTH}=AscentCore;
  const palettes={
    "50s":{bg:"#07111f",sky:"#477788",fg:"#e1ddc2",dim:"#607d83",cream:"#f3dfb2",ink:"#152b39",light:"#e5d7b4",dark:"#617982",blue:"#5a8f9e",earth:"#537e8b",land:"#9da67f",gold:"#ebb268",red:"#e58069",rock:"#9d8572",rockShade:"#614f50",green:"#8ccfaf",font:'700 19px "Atomic Display", sans-serif'},
    "80s":{bg:"#020604",sky:"#04140d",fg:"#58ff9b",dim:"#23784d",cream:"#ceffe5",ink:"#04160e",light:"#087c42",dark:"#032a17",blue:"#67cda2",earth:"#052d1c",land:"#16814a",gold:"#ffbd4d",red:"#ff544e",rock:"#0a2718",rockShade:"#07160e",green:"#6dffaa",font:'700 18px "Courier Prime","Courier New",monospace'},
    "90s":{bg:"#03131f",sky:"#41758f",fg:"#c7e4f3",dim:"#537d94",cream:"#fff2d6",ink:"#183445",light:"#cbd9db",dark:"#6c899c",blue:"#26a5c1",earth:"#326ca1",land:"#55c8a4",gold:"#ffe07b",red:"#f08259",rock:"#9eacb4",rockShade:"#576f80",green:"#91f0c5",font:'16px "Rocket Pixel", monospace'}
  };
  const rnd=AscentCore.random(2739),stars=Array.from({length:145},()=>[rnd()*W,rnd()*H,.5+rnd()*1.45,.22+rnd()*.65]);
  const dust=Array.from({length:65},()=>[rnd(),rnd(),rnd()]);
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function line(g,ps,c,w=1.5){g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  function poly(g,ps,fill,stroke,w=1.35){g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
  function rect(g,x,y,w,h,fill,stroke){if(fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}if(stroke){g.strokeStyle=stroke;g.lineWidth=1.3;g.strokeRect(x,y,w,h)}}
  function ellipse(g,x,y,rx,ry,fill,stroke,width=1.4){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
  function label(g,p,txt,x,y,size=19,color=p.fg){
    g.save();g.textAlign="center";g.textBaseline="middle";g.font=p.font.replace(/\d+px/,size+"px");g.lineJoin="round";g.lineWidth=3.5;g.strokeStyle=p.bg;g.strokeText(txt,x,y);g.fillStyle=color;g.fillText(txt,x,y);g.restore()
  }
  function atmosphere(g,p,s,id,ground){
    const space=clamp(s.km/90,0,1),top=p.bg,bottom=p.sky;
    g.fillStyle=top;g.fillRect(0,0,W,H);
    if(space<1){
      g.globalAlpha=1-space;
      if(id==="90s"){for(let j=0;j<12;j++){g.fillStyle=bottom;g.globalAlpha=(1-space)*(.18+.75*j/11);g.fillRect(0,j*H/12,W,H/12+1)}}
      else{const grd=g.createLinearGradient(0,0,0,H);grd.addColorStop(0,top);grd.addColorStop(1,bottom);g.fillStyle=grd;g.fillRect(0,0,W,H)}
      g.globalAlpha=1;
    }
    const skyEnd=Math.min(H,ground);
    g.save();g.beginPath();g.rect(0,0,W,skyEnd);g.clip();
    for(const [x,y,z,a] of stars){
      const Y=((y+s.scroll*.065+s.km*.7)%H+H)%H,alpha=a*(.13+.87*space);
      g.globalAlpha=alpha;g.fillStyle=z>1.55?p.cream:p.dim;const k=id==="90s"?2:Math.max(.7,z);
      g.fillRect(x,Y,k,k+(s.phase==="space"?Math.max(0,s.speed-40)*.042*z:0));if(z>1.8&&id!=="90s"){g.globalAlpha=alpha*.55;g.fillRect(x-2,Y+.5,5,.65);g.fillRect(x+.5,Y-2,.65,5)}
    }g.restore();g.globalAlpha=1;
  }
  function tower(g,p,ground,id,t){
    const x=127,y=ground-221,w=35;
    if(y>H+30)return;
    const shaded=id!=="80s";
    // Worn rounded foothills and the launch platform – all sky particles are clipped above this line.
    const hills=[[-10,ground-13],[25,ground-36],[70,ground-48],[120,ground-24],[160,ground-29],[207,ground-45],[253,ground-29],[300,ground-41],[356,ground-22],[410,ground-34],[410,H+2],[-10,H+2]];
    if(ground<H){poly(g,hills,p.ink,p.dim,1.2);rect(g,0,ground,W,H-ground+3,p.bg,p.dim)}
    rect(g,0,ground+5,W,22,p.ink,null);
    for(let i=12;i<W;i+=39)rect(g,i,ground+13,17,2,p.dim);
    poly(g,[[206,ground],[211,ground-14],[279,ground-14],[288,ground]],p.dark,p.fg);
    rect(g,x,y,w,221,shaded?p.dark:p.bg,p.fg);
    for(let j=0;j<7;j++){const yy=y+j*31;rect(g,x+3,yy+3,w-6,26,p.ink,p.dim);line(g,[[x+3,yy+3],[x+w-3,yy+29],[x+3,yy+29],[x+w-3,yy+3]],p.dim,1.2)}
    rect(g,x,y,5,221,p.light,p.fg);rect(g,x+w-5,y,5,221,p.dark,p.fg);
    line(g,[[x+w/2,y],[x+w/2,y-20]],p.fg);ellipse(g,x+w/2,y-22,3,3,Math.floor(t*2)%2?p.red:p.dim,p.fg,.6);
    for(const yy of [y+33,y+112]){
      poly(g,[[x+w,yy],[x+w+80,yy],[x+w+69,yy+12],[x+w,yy+21]],p.dark,p.fg);
      line(g,[[x+w+5,yy+5],[x+w+66,yy+5]],p.gold,2);
    }
    for(let i=0;i<5;i++){const xx=x+5+i*7;rect(g,xx,y+4,3,5,p.gold)}
  }
  const smoothstep=n=>{const t=clamp(n,0,1);return t*t*(3-2*t)};
  const earthOpacity=km=>smoothstep((km-65)/100)*(1-smoothstep((km-3300)/500));
  const earthLayer=typeof document==="undefined"?null:document.createElement("canvas");
  function globe(g,p,s,id){
    const opacity=earthOpacity(s.km);
    if(opacity<=0)return;
    if(opacity===1||!earthLayer){
      g.save();g.globalAlpha*=opacity;drawGlobe(g,p,s,id);g.restore();return;
    }
    // Fade the entire planet as a single layer, not each continent separately.
    // Match the current world scale, including the 90s low-resolution buffer.
    const scale=clamp(Math.abs(g.getTransform().a),.5,4);
    const width=Math.ceil(W*scale),height=Math.ceil(H*scale);
    if(earthLayer.width!==width)earthLayer.width=width;
    if(earthLayer.height!==height)earthLayer.height=height;
    const layer=earthLayer.getContext("2d");
    layer.setTransform(1,0,0,1,0,0);layer.clearRect(0,0,width,height);
    layer.setTransform(width/W,0,0,height/H,0,0);
    drawGlobe(layer,p,s,id);
    g.save();g.globalAlpha*=opacity;g.drawImage(earthLayer,0,0,W,H);g.restore();
  }
  function drawGlobe(g,p,s,id){
    const d=Math.max(0,s.km-100),r=clamp(580/(1+d/70),12,580),x=200-(1-r/580)*120,cy=H+Math.max(0,r-125);
    const y=cy;
    g.save();ellipse(g,x,y,r+3,r+3,null,p.blue,1.4);
    ellipse(g,x,y,r,r,p.earth,p.fg,1.4);g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.clip();
    if(id!=="80s"){ellipse(g,x-r*.27,y-r*.35,r*.95,r*.8,p.blue)}
    const continents=[[-.78,-.44,-.38,-.72,-.09,-.58,-.2,-.33,.01,-.12,-.23,.17,-.4,.62,-.54,.18,-.71,-.01], [.27,-.82,.64,-.59,.78,-.22,.57,-.16,.41,.13,.19,.04,.05,-.27,.18,-.4], [.19,.33,.41,.25,.68,.48,.51,.7,.25,.61]];
    for(const c of continents){const ps=[];for(let i=0;i<c.length;i+=2)ps.push([x+r*c[i],y+r*c[i+1]]);poly(g,ps,p.land,id==="80s"?p.dim:null)}
    if(id!=="80s"&&r>40){g.globalAlpha*=.12;ellipse(g,x+r*.57,y+r*.25,r*.65,r*.9,p.bg)}
    g.restore()
  }
  function flame(g,p,x,y,len,spread,id,t){
    const f=len*(.82+.18*Math.sin(t*35));
    if(id==="80s"){poly(g,[[x-spread,y],[x,y+f],[x+spread,y]],null,p.gold,1.7);line(g,[[x-3,y],[x,y+f*.56],[x+3,y]],p.cream,1.2);return}
    poly(g,[[x-spread,y],[x-spread*.75,y+f*.45],[x,y+f],[x+spread*.65,y+f*.45],[x+spread,y]],p.red,null);
    poly(g,[[x-spread*.67,y],[x,y+f*.67],[x+spread*.67,y]],p.gold,null);
    poly(g,[[x-spread*.33,y],[x,y+f*.38],[x+spread*.33,y]],p.cream,null)
  }
  function booster(g,p,x,y,a,burn,id,t){
    g.save();g.translate(x,y);g.rotate(a);g.scale(CRAFT_WIDTH,1);
    const fill=id==="80s"?p.ink:p.light;
    if(burn)flame(g,p,0,100,65*burn+15,13,id,t);
    poly(g,[[-13,0],[13,0],[13,90],[10,100],[-10,100],[-13,90]],fill,p.fg,1.6);
    rect(g,5,3,6,86,p.dark,null);rect(g,-13,15,26,6,p.red,p.dim);rect(g,-13,76,26,5,p.gold,p.dim);
    for(const yy of [33,52,68])line(g,[[-13,yy],[13,yy]],p.dim,1.0);
    for(const q of [-1,1])poly(g,[[q*13,5],[q*20,3],[q*20,18],[q*13,15]],p.dark,p.fg,1.2);
    for(const xx of [-7,0,7])rect(g,xx-2,99,4,4,p.dark,p.fg);
    g.restore()
  }
  // The cradle and waiting booster share a fixed contact point. At lift-off
  // the camera tracks the stack and the entire station falls away beneath it.
  function station(g,p,s,id,departing){
    const t=s.dockTime,locked=!departing&&t>=AscentCore.CONTACT_TIME;
    const drop=departing?(s.km-s.baseKm)*17+s.y-SHIP_Y:s.stationOffset;
    if(drop>300||drop< -650)return;
    const lamp=locked?p.green:p.gold,vector=id==="80s",metal=vector?p.ink:p.light;
    g.save();g.translate(W/2,SHIP_Y+30+drop);
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      // Solar arrays, articulated spars and insulated service modules.
      rect(g,25,54,164,9,p.dark,p.fg);
      for(let j=0;j<2;j++){
        const x=89+52*j;
        for(const y of [16,65]){
          rect(g,x,y,48,36,vector?p.bg:p.ink,p.fg);
          for(let a=0;a<4;a++)for(let b=0;b<3;b++)
            rect(g,x+3+11*a,y+3+10*b,9,8,vector?p.dark:b===0?p.blue:p.dim);
          line(g,[[x+2,y+2],[x+46,y+2]],p.blue,1);
        }
      }
      line(g,[[25,97],[81,63],[97,63]],p.dim,4);
      poly(g,[[37,42],[44,36],[72,36],[81,44],[81,73],[73,80],[44,80],[37,74]],metal,p.fg);
      rect(g,43,65,32,12,p.dark);rect(g,44,45,30,12,p.ink,p.dim);
      for(let i=0;i<4;i++)rect(g,47+6.5*i,48,4,5,p.gold);
      for(const x of [40,73])rect(g,x,37,4,42,p.dark,p.fg);
      // Tracking antennae and the paired guidance towers.
      line(g,[[60,36],[60,8],[73,-5]],p.fg,2);
      ellipse(g,60,8,4,4,p.dark,p.fg);
      g.save();g.translate(60,8);g.rotate(.75);
      g.beginPath();g.arc(0,-11,15,0,Math.PI);g.fillStyle=metal;g.fill();g.strokeStyle=p.fg;g.stroke();
      line(g,[[0,0],[0,-19]],p.fg);ellipse(g,0,-20,2,2,p.gold);g.restore();
      rect(g,23,-12,11,115,p.ink,p.fg);
      for(let j=0;j<7;j++){
        const y=j*15-8;
        line(g,[[24,y],[33,y+7],[24,y+14]],p.dim,1.3);
        rect(g,24,y+2,3,7,locked||Math.floor(s.t*6)%7===j?lamp:p.dim);
      }
      ellipse(g,28,-16,3,3,locked||Math.sin(s.t*7)>0?lamp:p.dim);
      for(const y of [4,80]){
        const end=locked?10:19;
        rect(g,end,y,24-end,7,p.dark,p.fg);rect(g,end-1,y-2,4,11,lamp,p.ink);
      }
      g.restore();
    }
    poly(g,[[-47,101],[47,101],[38,117],[27,125],[-27,125],[-38,117]],p.dark,p.fg);
    rect(g,-42,97,84,8,metal,p.fg);
    rect(g,-33,105,66,21,p.ink,p.fg);
    label(g,p,"DS-"+(departing?s.leg-1:s.leg),0,116,14,p.cream);
    if(!departing)booster(g,p,0,0,0,0,id,s.t);
    g.restore();
  }
  function ship(g,p,x,y,tilt,burn,id,t,attached,sideBurn=0,reverseBurn=0){
    g.save();g.translate(x,y);g.rotate(tilt*Math.PI/180);g.scale(CRAFT_WIDTH,1);
    if(burn&&!attached)flame(g,p,0,31,18+burn*43,9,id,t);
    if(reverseBurn&&!attached)for(const side of [-1,1]){
      g.save();g.translate(side*8,-23);g.rotate(Math.PI+side*.16);
      flame(g,p,0,0,9+reverseBurn*23,3.5,id,t);g.restore();
    }
    if(sideBurn&&!attached){
      g.save();g.translate(-Math.sign(sideBurn)*13,12);g.rotate(Math.sign(sideBurn)*Math.PI/2);
      flame(g,p,0,0,11+Math.abs(sideBurn)*12,4,id,t);g.restore();
    }
    const body=[[-12,26],[-12,-11],[-8,-24],[0,-34],[8,-24],[12,-11],[12,26],[8,30],[-8,30]];
    poly(g,body,id==="80s"?p.ink:p.light,p.fg,1.7);
    poly(g,[[0,-33],[8,-24],[12,-11],[12,26],[8,30],[3,30],[5,-10]],p.dark,null);
    if(id==="80s")line(g,[[0,-33],[8,-24],[12,-11],[12,26]],p.fg,.9);
    poly(g,[[-6,-17],[0,-24],[6,-17],[5,-9],[-5,-9]],p.blue,p.fg,1.1);
    line(g,[[-3,-18],[0,-21],[3,-18]],p.cream,1.1);
    rect(g,-12,-1,24,5,p.red,p.dim);rect(g,-12,21,24,3,p.gold,p.dim);
    for(const side of [-1,1]){
      poly(g,[[side*12,-8],[side*17,4],[side*12,6]],p.dark,p.fg);
      poly(g,[[side*12,10],[side*20,26],[side*20,29],[side*12,25]],p.dark,p.fg)
    }rect(g,-6,30,12,3,p.dark,p.fg);g.restore()
  }
  // A deterministic little spiral galaxy made of star clusters and diffuse
  // dust, independent of flight randomness. No collision rings or outlines.
  const galaxyDust=(()=>{
    const r=AscentCore.random(81522),pts=[];
    for(let i=0;i<320;i++){
      const arm=i%2,f=Math.pow(r(),.82),rad=4+f*35,
        scatter=(r()+r()+r()-1.5)*(.5+f*.9),
        a=arm*Math.PI+f*3.5+scatter,
        x=Math.cos(a)*rad+(r()-.5)*3,y=Math.sin(a)*rad+(r()-.5)*3;
      pts.push({x,y,size:.55+r()*1.45,alpha:.22+r()*.65,bright:r()>.77,f});
    }
    return pts;
  })();
  function wormhole(g,p,o,id,t){
    const c=id==="80s"?"#55e89e":id==="50s"?"#7eb4bd":"#69bdeb",
      hot=id==="80s"?"#caffc9":"#fff0c1",
      dim=id==="80s"?"#1b613d":id==="50s"?"#375c73":"#254b82";
    g.save();g.translate(o.x,o.y);g.scale(o.r/28,o.r/28);
    // Inclined luminous disk with slowly rotating, broad spiral arms.
    g.rotate((o.phase||0)*.24-.4);g.scale(1,.72);g.rotate((o.age||0)*.5+(o.phase||0));
    const glow=g.createRadialGradient(0,0,1,0,0,42);
    glow.addColorStop(0,hot);glow.addColorStop(.12,c);glow.addColorStop(.36,dim);glow.addColorStop(1,"transparent");
    g.globalAlpha=id==="80s"?.48:.73;ellipse(g,0,0,42,42,glow);
    // Nebulous arm material underneath the fine stars, with a gentle fade.
    for(const arm of [0,Math.PI]){
      for(let j=1;j<=16;j++){
        const f=j/16,rad=4+f*32,a=arm+f*3.5;
        g.globalAlpha=.08*(1-f)+.035;
        ellipse(g,Math.cos(a)*rad,Math.sin(a)*rad,4.2+f*1.7,3.8+f*1.2,c);
      }
    }
    for(const q of galaxyDust){
      g.globalAlpha=q.alpha*(1-q.f*.48);const color=q.bright?hot:c;
      if(id==="90s"){rect(g,Math.round(q.x),Math.round(q.y),Math.max(1.3,q.size),Math.max(1.3,q.size),color)}
      else ellipse(g,q.x,q.y,q.size*.68,q.size*.68,color);
    }
    g.globalAlpha=.8;ellipse(g,0,0,4.4,4.4,hot);
    g.globalAlpha=1;ellipse(g,0,0,1.9,1.9,"#fff8dd");
    g.restore();
  }
  function riftColor(p,id){return id==="80s"?"#ffc96a":id==="50s"?"#efc985":"#ffd075"}
  function rift(g,p,o,id){
    const pts=AscentCore.riftPoints(o),t=o.age||0,a=o.phase||0,r=o.r,
      gold=riftColor(p,id),ember=id==="50s"?"#d47a40":id==="80s"?"#ff8635":"#eb8142",hot="#fff4ce";
    const pulse=.89+.11*Math.sin(t*4.4+a);
    // A living ribbon of energy: tapered plasma folds weave around a bright
    // centreline, with a warm diffuse halo and light travelling along the tear.
    const width=f=>Math.pow(Math.max(0,Math.sin(Math.PI*f)),.52)*(.78+.22*Math.sin(f*16-t*4.2+a));
    const strand=(factor,offset=0,phase=0)=>pts.map(([x,y],i)=>{
      const f=i/(pts.length-1),w=width(f),wave=Math.sin(f*18-t*4.1+phase+a);
      return [x+r*w*(offset+factor*wave),y+r*w*.055*Math.cos(f*18-t*4.1+phase+a)];
    });
    const envelope=(factor,twist)=>{
      const left=[],right=[];
      pts.forEach(([x,y],i)=>{
        const f=i/(pts.length-1),w=r*factor*width(f),shift=r*.065*width(f)*Math.sin(f*11-t*2.7+twist);
        left.push([x+shift-w,y]);right.push([x+shift+w,y]);
      });
      return left.concat(right.reverse());
    };
    g.save();g.globalCompositeOperation="lighter";g.lineCap="round";g.lineJoin="round";
    // Soft layered diffusion tapers into space, not a hard uniform outline.
    g.globalAlpha=.07*pulse;poly(g,envelope(.39,0),ember,null);
    g.globalAlpha=.13*pulse;poly(g,envelope(.30,2),ember,null);
    g.globalAlpha=.18*pulse;poly(g,envelope(.22,4),gold,null);
    g.shadowColor=gold;g.shadowBlur=id==="90s"?5:12;
    g.globalAlpha=.24*pulse;line(g,strand(.17,-.03,0),ember,5);
    g.globalAlpha=.27*pulse;line(g,strand(.19,.035,Math.PI),gold,4);
    g.globalAlpha=.32*pulse;line(g,strand(.12,0,1.8),gold,4.2);
    g.shadowBlur=0;g.globalAlpha=.30*pulse;line(g,pts,gold,7);
    g.globalAlpha=.86*pulse;line(g,pts,hot,1.6);
    // Fine sinuous inner threads, travelling in opposite directions.
    for(const [offset,phase] of [[-.065,.8],[.065,3.8], [0,5.5]]){
      g.globalAlpha=.48*pulse;line(g,strand(.11,offset,phase),gold,.85);
    }
    function sample(arr,f){const pos=clamp(f,0,1)*(arr.length-1),i=Math.min(arr.length-2,Math.floor(pos)),u=pos-i;return [arr[i][0]+(arr[i+1][0]-arr[i][0])*u,arr[i][1]+(arr[i+1][1]-arr[i][1])*u]}
    // A stream of bright travelling motes and tiny warm streaks in the plasma.
    const flow=strand(.09,0,2.1);
    for(let j=0;j<20;j++){
      const f=((j/20+t*(.21+(j%3)*.035)+a*.13)%1+1)%1,w=width(f),[x,y]=sample(flow,f),[tx,ty]=sample(flow,Math.max(0,f-.025-.012*(j%3)));
      const sparkle=.68+.32*Math.sin(t*6+j*2.1);
      g.globalAlpha=.54*w*sparkle;line(g,[[tx,ty],[x,y]],j%3?gold:hot,j%3?1.1:1.75);
      if(j%4===0){g.globalAlpha=.68*w;ellipse(g,x,y,1.7,1.7,hot);}
    }
    // Wisps peel off the two edges then fade back into the ribbon.
    for(let i=3;i<pts.length-2;i+=5){
      const f=i/(pts.length-1),[x,y]=pts[i],side=i%2?1:-1,w=width(f),k=.75+.25*Math.sin(t*5+i+a);
      g.globalAlpha=.18*w*pulse;line(g,[[x,y],[x+side*r*.18*w,y-r*.07],[x+side*r*.36*w*k,y-r*.22]],ember,1.2);
    }
    g.restore();
  }
  function riftJump(g,p,s,id){
    const j=s.riftFlash;if(!j||s.phase!=="space")return;
    const f=clamp(j.age/.75,0,1),c=riftColor(p,id);
    g.save();
    for(const [x,arrival] of [[j.fromX,false],[j.toX,true]]){
      const a=arrival?1-f:(1-f)*.68,r=arrival?10+f*35:13+f*29;
      g.globalAlpha=.6*a;ellipse(g,x,j.y,r*.7,r*1.35,null,c,2.4);
      g.globalAlpha=.22*a;ellipse(g,x,j.y,r*.96,r*1.6,null,p.cream,1.5);
      for(let i=0;i<8;i++){const angle=i*Math.PI/4;g.globalAlpha=.6*a;ellipse(g,x+Math.cos(angle)*r,j.y+Math.sin(angle)*r*1.4,1.4,1.4,c)}
    }
    g.restore();
  }
  function hazard(g,p,o,id,t){
    if(o.kind==="wormhole"){wormhole(g,p,o,id,t);return;}
    if(o.kind==="rift"){rift(g,p,o,id);return;}
    if(o.fast){
      // Small, fast meteors leave short directional ion trails.
      const speed=Math.hypot(o.vx||0,o.vy||1),dx=(o.vx||0)/speed,dy=(o.vy||1)/speed;
      g.save();g.globalAlpha=.66;line(g,[[o.x-dx*o.r,o.y-dy*o.r],[o.x-dx*(o.r+23),o.y-dy*(o.r+23)]],p.gold,Math.max(2,o.r*.25));
      g.globalAlpha=.25;line(g,[[o.x-dx*o.r,o.y-dy*o.r],[o.x-dx*(o.r+40),o.y-dy*(o.r+40)]],p.red,Math.max(3,o.r*.52));g.restore();
    }
    if(o.kind==="ufo"&&o.shootState===1){
      // Thin, dashed warning trajectory – the laser follows this locked aim.
      g.save();g.globalAlpha=.28+.38*(1-Math.max(0,o.charge)/.58);g.setLineDash([6,7]);
      for(const {x,y,a,length} of AscentCore.ufoRays(o))line(g,[[x,y],[x+Math.cos(a)*length,y+Math.sin(a)*length]],p.red,1.7);
      g.setLineDash([]);
      const a=10+Math.sin(t*35)*2;line(g,[[o.aimX-a,o.aimY],[o.aimX+a,o.aimY]],p.red,1.4);line(g,[[o.aimX,o.aimY-a],[o.aimX,o.aimY+a]],p.red,1.4);g.restore();
    }
    g.save();g.translate(o.x,o.y);g.rotate(o.kind==="ufo"?Math.sin(o.age*2)*.1:o.age*o.spin+o.phase);const r=o.r;
    if(o.kind==="rock"){
      const pts=o.points.map(([a,v])=>[Math.cos(a)*r*v,Math.sin(a)*r*v]);
      poly(g,pts,p.rock,p.fg,1.5);
      if(id!=="80s"){
        g.save();g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();poly(g,[[r*.1,-r],[r,-r],[r,r],[-r,r],[-r*.35,r*.12]],p.rockShade,null);g.restore();
      }
      ellipse(g,-r*.23,-r*.26,r*.23,r*.15,p.rockShade,p.dim);ellipse(g,r*.35,r*.1,r*.14,r*.19,p.rockShade,p.dim);ellipse(g,-r*.26,r*.41,r*.13,r*.1,p.rockShade,p.dim);
      for(let j=0;j<5;j++){const a=j*2.39;rect(g,Math.cos(a)*r*.58,Math.sin(a)*r*.57,1.5,1.5,p.dim)}
    }else if(o.kind==="junk"){
      const panelColor=id==="80s"?p.ink:p.blue;
      rect(g,-r*.32,-r*.43,r*.64,r*.85,p.light,p.fg);
      rect(g,-r*.14,-r*.61,r*.28,r*.23,p.dark,p.fg);
      for(const q of [-1,1]){
        rect(g,q>0?r*.32:-r,r*-0.23,r*.68,r*.55,panelColor,p.fg);
        for(let i=0;i<3;i++){const xx=q>0?r*.32+i*r*.22:-r+i*r*.22;line(g,[[xx,-r*.23],[xx,r*.32]],p.dim,.8)}
        line(g,[[q*r*.34,r*.045],[q*r,r*.045]],p.dim,.8);
      }
      ellipse(g,0,0,r*.18,r*.18,p.dark,p.fg);line(g,[[0,-r*.61],[r*.24,-r*.9]],p.fg,1);ellipse(g,r*.27,-r*.91,1.8,1.8,p.gold)
    }else if(o.variant==="twin"){
      // Heavier raider: swept angular wings, red armour and two visible emitters.
      poly(g,[[-r,-r*.23],[-r*.49,-r*.35],[-r*.26,-r*.67],[r*.26,-r*.67],[r*.49,-r*.35],[r,-r*.23],[r*.88,r*.20],[r*.45,r*.46],[-r*.45,r*.46],[-r*.88,r*.20]],p.dark,p.red,1.8);
      poly(g,[[-r*.76,-r*.16],[-r*.38,-r*.36],[-r*.27,r*.12],[-r*.83,r*.19]],p.red,p.fg,1);
      poly(g,[[r*.76,-r*.16],[r*.38,-r*.36],[r*.27,r*.12],[r*.83,r*.19]],p.red,p.fg,1);
      poly(g,[[-r*.25,-r*.43],[0,-r*.59],[r*.25,-r*.43],[r*.18,-r*.13],[-r*.18,-r*.13]],p.blue,p.fg,1.2);
      for(const k of [-.47,.47]){
        const x=r*k,y=r*.27,charge=o.shootState===1?1+Math.sin(t*28)*.2:0;
        ellipse(g,x,y,4.5,4.5,p.ink,p.red,1.2);
        ellipse(g,x,y,2.4+charge,2.4+charge,charge?p.cream:p.gold);
      }
    }else{
      // Original saucer, clearly distinct from the debris and rock silhouettes.
      ellipse(g,0,0,r,r*.44,p.dark,p.fg,1.5);
      ellipse(g,0,-r*.22,r*.47,r*.48,p.blue,p.fg,1.5);
      ellipse(g,-r*.12,-r*.43,r*.14,r*.07,p.cream,null);
      ellipse(g,0,r*.14,r*.96,r*.23,p.light,p.fg,1.4);
      for(const k of [-.65,-.33,0,.33,.65])ellipse(g,r*k,r*.14,2.4,1.8,Math.floor(t*4+k*3)%2?p.gold:p.green,null);
      if(o.shootState===1){const pulse=3+Math.sin(t*28)*1.5;ellipse(g,0,r*.36,pulse+3,pulse+3,null,p.red,1.5);ellipse(g,0,r*.36,pulse,pulse,p.cream,p.red)}
    }
    g.restore()
  }
  function laser(g,p,o){
    const speed=Math.hypot(o.vx,o.vy),dx=o.vx/speed,dy=o.vy/speed;
    g.save();g.globalAlpha=.28;line(g,[[o.x-dx*26,o.y-dy*26],[o.x+dx*4,o.y+dy*4]],p.red,7);
    g.globalAlpha=1;line(g,[[o.x-dx*17,o.y-dy*17],[o.x+dx*4,o.y+dy*4]],p.red,3.8);
    line(g,[[o.x-dx*10,o.y-dy*10],[o.x+dx*4,o.y+dy*4]],p.cream,1.7);g.restore();
  }
  function radiationMark(g,x,y,red){
    // Draw the standard trefoil with three fan-shaped lobes, not a font glyph.
    g.save();g.translate(x,y);
    g.fillStyle=red;
    for(let i=0;i<3;i++){
      const a=Math.PI/2+i*Math.PI*2/3,b=a-Math.PI/6,c=a+Math.PI/6;
      g.beginPath();g.arc(0,0,9,b,c);g.arc(0,0,3.8,c,b,true);g.closePath();g.fill();
    }
    ellipse(g,0,0,2.2,2.2,red);g.restore();
  }
  function cargoCanister(g,id){
    const yellow=id==="50s"?"#efcb65":id==="80s"?"#ffdb57":"#ffdc55",
      cap=id==="50s"?"#fae3a0":"#fff0a0",shade=id==="50s"?"#b58a3d":"#c99327",
      red=id==="50s"?"#a93232":"#bb2c35",outline="#59391a";
    // One uninterrupted drum surface. The lower arc is only the outer
    // silhouette; there is no interior bottom seam.
    const body=()=>{
      g.beginPath();g.moveTo(-14,-14);g.lineTo(14,-14);g.lineTo(14,12);
      g.quadraticCurveTo(0,20,-14,12);g.closePath();
    };
    body();g.fillStyle=yellow;g.fill();
    g.save();body();g.clip();
    rect(g,8,-14,6,32,shade);
    rect(g,-12,-14,4,32,cap);
    // Both band edges follow the same forward curve as the lid.
    g.beginPath();g.moveTo(-14,-12);g.quadraticCurveTo(0,-5,14,-12);
    g.lineTo(14,-5);g.quadraticCurveTo(0,2,-14,-5);g.closePath();
    g.fillStyle=red;g.fill();
    g.restore();
    body();g.strokeStyle=outline;g.lineWidth=1.3;g.stroke();
    ellipse(g,0,-14,15,4,cap,outline,1.3);
    ellipse(g,0,-14,10.5,2,yellow,shade,.9);
    radiationMark(g,0,5,red);
  }
  function cargoTransfer(g,p,s,id){
    if(s.phase!=="docking"||s.dockTime<AscentCore.CONTACT_TIME||!s.delivered)return;
    const t=s.dockTime-AscentCore.CONTACT_TIME,n=Math.min(s.delivered,4);
    // Representative yellow drums move from the orbiter to the two service bays.
    for(let i=0;i<n;i++){
      const u=(t-.12-i*.105)/.68;if(u<0||u>1)continue;
      const f=smoothstep(u),side=i%2?1:-1;
      g.save();g.translate(W/2+side*(7+52*f),s.y+8+77*f);g.rotate(side*.45*f);g.scale(.48,.48);
      g.globalAlpha=Math.min(1,(1-u)*7);cargoCanister(g,id);g.restore();
    }
    if(t<1.1){
      label(g,p,"CF-252 TRANSFER",200,164,15,p.gold);
      const f=clamp(t/1.1,0,1);rect(g,135,179,130,5,p.ink,p.dim);rect(g,135,179,130*f,5,p.gold);
    }else{
      label(g,p,"CF-252 DELIVERED ×"+s.delivered,200,164,15,p.green);
      label(g,p,"+"+(s.delivered*AscentCore.CARGO_POINTS).toLocaleString("en-IE")+" PTS",200,189,21,p.gold);
    }
  }
  function pickup(g,p,o,id){
    const c=o.kind==="fuel"?p.gold:o.kind==="field"?fieldColor(p,id):o.kind==="laserPower"?p.gold:p.green,cycle=.85+.15*Math.sin(o.age*7),r=o.r;
    g.save();g.translate(o.x,o.y);
    if(o.kind==="cargo"){
      // A free-floating drum tumbles around its centre. Derive spin from
      // its lane so no gameplay RNG changes and neither direction dominates.
      const direction=Math.round(o.x)%2?1:-1;
      g.rotate(direction*(o.age||0)*1.65);
      cargoCanister(g,id);
      g.restore();return;
    }
    // A glow and label identify supplies, but never surround the cargo drum.
    g.globalAlpha=.13;ellipse(g,0,0,r+7,r+7,c);g.globalAlpha=1;
    poly(g,[[0,-r-3],[r+3,0],[0,r+3],[-r-3,0]],p.ink,c,2);
    if(o.kind==="fuel"){
      rect(g,-6,-8,12,16,p.dark,c);rect(g,-3,-12,6,4,c);line(g,[[-3,0],[3,0]],c,2);line(g,[[0,-3],[0,3]],c,2);
    }else if(o.kind==="laserPower"){
      line(g,[[0,10],[0,-11]],c,3.8);
      line(g,[[-6,-4],[0,-11],[6,-4]],p.cream,2);
      line(g,[[-6,9],[6,9]],c,2);
      line(g,[[0,1],[0,-10]],p.cream,1.4);
    }else if(o.kind==="field"){
      ellipse(g,0,0,10,10,null,c,2);
      ellipse(g,0,0,6,6,null,c,1.3);
      ellipse(g,0,0,2.4,2.4,p.cream);
      for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])line(g,[[Math.cos(a)*11,Math.sin(a)*11],[Math.cos(a)*14,Math.sin(a)*14]],c,1.6);
    }else{
      poly(g,[[-8,-7],[0,-10],[8,-7],[8,1],[4,7],[0,10],[-4,7],[-8,1]],p.dark,c,1.5);
      line(g,[[-4,0],[4,0]],c,1.8);line(g,[[0,-4],[0,4]],c,1.8)
    }
    g.globalAlpha=cycle;label(g,p,o.kind==="fuel"?"FUEL":o.kind==="field"?"FIELD":o.kind==="laserPower"?"LASER":"SHIELD",0,r+12,o.kind==="field"?12:11,c);g.restore()
  }
  function playerBeam(g,p,s,id){
    if(s.phase!=="space")return;
    const pulse=AscentCore.laserIntensity(s);
    if(pulse>0){
      const {x,y}=AscentCore.laserOrigin(s),c=fieldColor(p,id),width=AscentCore.LASER_HALF_WIDTH*2;
      g.save();g.globalAlpha=.25*pulse;line(g,[[x,y],[x,0]],c,width+2.6);
      g.globalAlpha=.92*pulse;line(g,[[x,y],[x,0]],c,width);
      g.globalAlpha=pulse;line(g,[[x,y],[x,0]],p.cream,1.35);
      ellipse(g,x,y,2.4,2.4,p.cream,c,.8);g.restore();
    }
    for(const b of s.laserBursts||[]){
      const f=b.age/.35;g.save();g.globalAlpha=1-f;
      for(let j=0;j<9;j++){const a=j*Math.PI*2/9+b.x*.06,r=b.r*(.25+f*.9);line(g,[[b.x+Math.cos(a)*r,b.y+Math.sin(a)*r],[b.x+Math.cos(a)*(r+6),b.y+Math.sin(a)*(r+6)]],j%3?p.gold:p.cream,1.7)}
      g.restore();
    }
  }
  function fieldColor(p,id){return id==="80s"?p.green:"#8af1ff"}
  function forceField(g,p,s,id){
    if(!(s.fieldTime>0)||s.phase!=="space")return;
    const c=fieldColor(p,id),r=AscentCore.FIELD_RADIUS,elapsed=AscentCore.FIELD_DURATION-s.fieldTime;
    g.save();g.translate(s.x,s.y);
    // Expanding first wave, then a soft, stable bubble centred on the ship.
    if(elapsed<.8){
      const f=clamp(elapsed/.8,0,1);
      g.globalAlpha=(1-f)*.82;ellipse(g,0,0,r+(H+100)*f,r+(H+100)*f,null,c,3);
      g.globalAlpha=(1-f)*.26;ellipse(g,0,0,r+(H+100)*f-9,r+(H+100)*f-9,null,c,1.5)
    }
    const pulse=.5+.5*Math.sin(s.t*7);
    const fade=Math.min(1,s.fieldTime*2.7);
    g.globalAlpha=(.07+.025*pulse)*fade;ellipse(g,0,0,r,r,c);
    g.globalAlpha=(.75+.22*pulse)*fade;ellipse(g,0,0,r,r,null,c,2.2);
    g.globalAlpha=.27*fade;ellipse(g,0,0,r-7,r-7,null,c,1.5);
    g.globalAlpha=.5*fade;
    for(let i=0;i<6;i++){const a=s.t*.55+i*Math.PI/3;g.beginPath();g.arc(0,0,r+4,a,a+.26);g.strokeStyle=c;g.lineWidth=2;g.stroke()}
    g.restore();
  }
  function recordGhost(g,p,s,id){
    const b=s.bestGhost;if(!b||s.phase!=="space")return;
    const y=AscentCore.ghostY(s.km,b.km);
    if(y<-45||y>H+45)return;
    const c=id==="80s"?p.green:"#9ae5ed",x=Number.isFinite(b.x)?b.x:W/2;
    g.save();g.globalAlpha=.50;g.setLineDash([6,8]);line(g,[[0,y],[W,y]],c,1.4);g.setLineDash([]);
    g.globalAlpha=.44;ship(g,p,x,y,b.tilt||0,0,id,0,false,0);
    g.globalAlpha=.94;label(g,p,"BEST "+Math.floor(b.km).toLocaleString("en-IE")+" KM",W/2,y-46,14,c);
    g.restore();
  }
  function shield(g,p,s,id){
    if(s.phase!=="space"||(!s.shield&&!s.hitFlash))return;
    const c=id==="90s"?"#82efff":p.green;
    g.save();g.translate(s.x,s.y);g.rotate(s.tilt*Math.PI/180);g.scale(CRAFT_WIDTH,1);
    if(s.shield>0){
      g.globalAlpha=.11;ellipse(g,0,0,28,40,c);
      g.globalAlpha=.60;
      for(let j=0;j<s.shield;j++){
        g.beginPath();g.ellipse(0,0,28,40,0,-Math.PI/2+j*2*Math.PI/3+.09,-Math.PI/2+(j+1)*2*Math.PI/3-.09);g.strokeStyle=c;g.lineWidth=1.6;g.stroke()
      }
    }
    if(s.hitFlash>0){
      const f=1-s.hitFlash/.72;g.globalAlpha=1-f;ellipse(g,0,0,29+f*35,41+f*35,null,s.shield?c:p.red,2.4);
      for(let j=0;j<12;j++){const a=j*Math.PI/6,rr=28+38*f;const x=Math.cos(a)*rr,y=Math.sin(a)*(rr+10);rect(g,x-1,y-1,3,3,j%2?c:p.gold)}
    }
    g.restore()
  }
  // Hull pieces retain the same silhouettes and colours as the flying ship.
  const chunks=[
    {x:0,y:-23,vx:-19,vy:-142,rot:-2.1,shape:[[0,-11],[8,-1],[11,8],[-11,8],[-8,-1]],type:"nose"},
    {x:-9,y:-4,vx:-106,vy:-54,rot:-3.0,shape:[[-7,-10],[7,-10],[6,10],[-7,6]],type:"hull"},
    {x:9,y:0,vx:118,vy:-41,rot:3.3,shape:[[-7,-10],[7,-8],[7,10],[-6,7]],type:"hull"},
    {x:-13,y:16,vx:-140,vy:34,rot:4,shape:[[5,-9],[-8,8],[-8,11],[5,7]],type:"fin"},
    {x:13,y:16,vx:149,vy:47,rot:-3.8,shape:[[-5,-9],[8,8],[8,11],[-5,7]],type:"fin"},
    {x:0,y:23,vx:23,vy:128,rot:2.4,shape:[[-10,-7],[10,-7],[6,9],[-6,9]],type:"engine"},
    {x:3,y:-11,vx:80,vy:-111,rot:-4.3,shape:[[-4,-3],[4,-7],[7,3],[-4,6]],type:"window"}
  ];
  function explosion(g,p,s,id){
    const t=s.crashAge||0,ang=s.tilt*Math.PI/180,fade=Math.max(0,1-t/2.5);
    const motion=s.crashMotion||{x:0,y:0,vx:0,vy:0};
    // The impact originates on the side that was struck, then the gas and
    // debris inherit the ship/impactor momentum. In vacuum they coast rather
    // than falling, slowing against air, or forming rising smoke.
    const cx=motion.x+motion.vx*t,cy=motion.y+motion.vy*t;
    g.save();g.translate(s.x,s.y);
    // Brief white-hot flash and cooling, rounded, expanding gas. No starburst
    // or polygonal shock shape. The 80s vector version uses curved outlines.
    if(t<.78){
      const life=1-t/.78,r=9+158*t,heat=Math.exp(-t*4.8);
      g.save();g.translate(cx,cy);
      if(id==="80s"){
        g.globalAlpha=life*.22;ellipse(g,0,0,r,r,p.red);
        g.globalAlpha=life*.78;ellipse(g,0,0,r*.88,r*.91,null,p.gold,1.8);
        g.globalAlpha=heat*.92;ellipse(g,0,0,r*.32+3,r*.32+3,p.cream,p.gold,1.2);
        // Faint filaments in the expanding gas, drawn as curves.
        for(let j=0;j<8;j++){
          const [a,b,z]=dust[j],theta=a*Math.PI*2;
          g.globalAlpha=life*(.17+.28*z);
          const radius=r*(.48+b*.42);
          g.beginPath();g.arc(Math.cos(theta)*r*.13,Math.sin(theta)*r*.13,radius,theta-.34,theta+.44);
          g.strokeStyle=j%3===0?p.cream:p.gold;g.lineWidth=1+z*.5;g.stroke();
        }
      }else{
        const cloud=g.createRadialGradient(0,0,1,0,0,r);
        cloud.addColorStop(0,p.cream);cloud.addColorStop(.21,p.gold);cloud.addColorStop(.54,p.red+"a0");cloud.addColorStop(1,p.red+"00");
        g.globalAlpha=life*.87;ellipse(g,0,0,r,r,cloud);
        // Overlapping round volumes of rapidly dispersing hot gas.
        for(let j=0;j<13;j++){
          const [a,b,z]=dust[j],theta=a*Math.PI*2,dist=(.25+b*.8)*r;
          const x=Math.cos(theta)*dist,y=Math.sin(theta)*dist,rr=5+r*(.14+z*.16);
          const puff=g.createRadialGradient(x,y,0,x,y,rr);
          puff.addColorStop(0,j%3===0?p.gold:p.red);puff.addColorStop(1,p.red+"00");
          g.globalAlpha=life*(.34+z*.23);ellipse(g,x,y,rr,rr,puff)
        }
        g.globalAlpha=heat;ellipse(g,0,0,5+r*.18,5+r*.18,p.cream);
      }
      g.restore();
    }
    // A very thin shell of expelled gas expands and fades in every direction.
    if(t<.63){g.globalAlpha=(1-t/.63)*.46;ellipse(g,cx,cy,12+t*192,12+t*192,null,p.gold,1.3)}
    // Hot streaks move on individual velocity vectors, not in a growing star.
    for(let j=0;j<65;j++){
      const [a,b,z]=dust[j],theta=a*Math.PI*2,d=Math.cos(theta),e=Math.sin(theta);
      const v=55+b*205,life=.35+z*1.35;
      if(t>=life)continue;
      const vx=motion.vx+d*v,vy=motion.vy+e*v;
      const x=motion.x+d*4+vx*t,y=motion.y+e*4+vy*t,tail=Math.min(t,.022+z*.047);
      g.globalAlpha=Math.pow(1-t/life,1.3)*(.55+z*.45);
      const color=t<life*.24?p.cream:t<life*.65?p.gold:p.red;
      line(g,[[x-vx*tail,y-vy*tail],[x,y]],color,.8+z*2);
      if(z>.75)ellipse(g,x,y,1+z,1+z,color);
    }
    // Larger, identifiable hardware pieces move at constant velocity with
    // independent angular momentum. Rotate their ejection vectors with the
    // original hull attitude rather than always blowing apart screen-up.
    g.globalAlpha=Math.min(1,fade*2);
    for(const part of chunks){
      const ox=part.x*CRAFT_WIDTH,oy=part.y;
      const vx=motion.vx+part.vx*Math.cos(ang)-part.vy*Math.sin(ang),
        vy=motion.vy+part.vx*Math.sin(ang)+part.vy*Math.cos(ang);
      const px=ox*Math.cos(ang)-oy*Math.sin(ang)+vx*t,py=ox*Math.sin(ang)+oy*Math.cos(ang)+vy*t;
      g.save();g.translate(px,py);g.rotate(ang+part.rot*t);g.scale(CRAFT_WIDTH,1);
      const c=part.type==="window"?p.blue:part.type==="fin"||part.type==="engine"?p.dark:id==="80s"?p.ink:p.light;
      poly(g,part.shape,c,p.fg,1.5);
      if(part.type==="nose"){poly(g,[[-4,0],[0,-5],[4,0],[3,4],[-3,4]],p.blue,p.fg,.9)}
      else if(part.type==="hull")rect(g,-5,1,10,3,p.red);
      else if(part.type==="engine"){rect(g,-4,5,8,2,p.gold);if(t<.35)flame(g,p,0,8,12*(1-t/.35),4,id,t)}
      g.restore();
    }
    g.restore()
  }
  const buffer=typeof document==="undefined"?null:document.createElement("canvas");
  function paint(canvas,s,id,{demo=false}={}){
    const p=palettes[id]||palettes["50s"],pix=id==="90s",out=canvas.getContext("2d");if(!canvas.width||!canvas.height)return;
    let ctx=out,c=canvas;
    if(pix&&buffer){c=buffer;c.width=200;c.height=Math.max(1,Math.round(c.width*canvas.height/canvas.width));ctx=c.getContext("2d")}
    const k=demo?Math.min(c.width/W,c.height/310):Math.min(c.width/W,c.height/H),ox=(c.width-W*k)/2,oy=demo?(c.height-310*k)/2-345*k:(c.height-H*k)/2;
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=p.bg;ctx.fillRect(0,0,c.width,c.height);ctx.save();ctx.translate(ox,oy);ctx.scale(k,k);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
    const ground=629+(s.phase==="pad"?0:Math.min(1600,s.km*25));
    atmosphere(ctx,p,s,id,ground);globe(ctx,p,s,id);
    if(s.km<32)tower(ctx,p,ground,id,s.t);
    const attached=s.phase==="pad"||s.phase==="launch";
    const docking=s.phase==="docking"||s.phase==="docked";
    if(docking||attached&&s.leg>1)station(ctx,p,s,id,attached);
    if(attached){
      // Clean launch: retain the engine flame, without the smoke cloud.
      booster(ctx,p,s.x,s.y+30,0,s.burn,id,s.t);
    }else if(!docking){
      const pose=AscentCore.spentBoosterPose(s);
      if(pose)booster(ctx,p,pose.x,pose.y,pose.angle,0,id,s.t);
    }
    if(!demo)recordGhost(ctx,p,s,id);
    for(const o of s.hazards)hazard(ctx,p,o,id,s.t);
    for(const o of s.pickups||[])pickup(ctx,p,o,id);
    for(const o of s.shots||[])laser(ctx,p,o);
    if(s.phase!=="crash"){
      if(!attached){riftJump(ctx,p,s,id);playerBeam(ctx,p,s,id);forceField(ctx,p,s,id);if(!s.fieldTime)shield(ctx,p,s,id);}
      ship(ctx,p,s.x,s.y,s.tilt,s.burn,id,s.t,attached,s.sideBurn,s.reverseBurn);
    }else explosion(ctx,p,s,id);
    if(!demo)cargoTransfer(ctx,p,s,id);
    if(!demo){
      if(s.phase==="pad"){label(ctx,p,"READY",200,110,24,p.gold)}
      else if(s.phase==="launch")label(ctx,p,"LEVEL "+s.leg+"  ·  ASCENT",200,88,18,p.gold);
      else if(s.phase==="docking"){
        label(ctx,p,"DEEP SPACE "+s.leg,200,101,25,p.cream);
        const locked=s.dockTime>=AscentCore.CONTACT_TIME;
        label(ctx,p,locked?"DOCKED":s.dockTime<AscentCore.STATION_PASS_TIME?"STATION FLYBY":s.dockTime<3.35?"REVERSE THRUST":"AUTO DOCKING",200,134,16,locked?p.green:p.gold);
      }
      else if(s.phase==="space"){
        if(s.flash>0)label(ctx,p,"STAGE SEPARATION",200,355,20,p.gold);
        else {
          const left=Math.ceil(AscentCore.destination(s)-s.km);
          const title=left===0?"DEEP SPACE "+s.leg+"  ·  CLEARING TRAFFIC":left<=1000?"DEEP SPACE "+s.leg+"  ·  "+left+" KM":"LEVEL "+s.leg+"  ·  "+(s.leg===2?"GRAVITY WELLS":s.leg===3?"TWIN SHOT":s.leg===4?"LASER POWER-UP":s.leg>=5?"SPACE RIFTS":AscentCore.zone(s.km));
          label(ctx,p,title,200,H-20,14,left<=1000?p.gold:p.cream);
        }
        if(Math.abs(AscentCore.gravityPull(s))>15){
          label(ctx,p,"GRAVITY PULL",200,110,15,p.gold);
        }
        if(s.noticeTimer>0){
          const c=s.notice.startsWith("SHIELD HIT")||s.notice==="SHIELD LOST"?p.red:s.notice.startsWith("FUEL")?p.gold:p.green;
          label(ctx,p,s.notice,clamp(s.x,90,W-90),s.y+66,15,c);
        }
      }
    }
    ctx.restore();
    if(pix&&buffer){out.setTransform(1,0,0,1,0,0);out.imageSmoothingEnabled=false;out.drawImage(buffer,0,0,canvas.width,canvas.height)}
  }
  function icon(id){
    const p=palettes[id]||palettes["50s"],fill=id==="80s"?"none":p.rock;
    return '<svg viewBox="0 0 56 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path fill="'+fill+'" d="M4 13L10 6 19 7 23 14 19 22 10 24 4 19Z"/><path d="M11 12l5 2-1 5-5-1zM31 4l7 3 2 6-4 5-7-2-2-6zM42 22l7-1 5 5-2 7-8 1-4-6zM30 30l-5-3 3-10 5 1 1 10-4 2zM28 31l-3 4m7-4 1 4"/></svg>'
  }
  return {paint,icon,earthOpacity};
})();
