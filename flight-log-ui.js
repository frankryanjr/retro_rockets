/* All rendered names have passed the game's callsign validation. User-supplied scores are bounded integers. */
const FlightLogUI=(()=>{
  const missionName=m=>m==="career"?"CAREER":PLACES[m]?.[0]||"ASTEROIDS";
  const owner=()=>fromPlay?pilot:"";
  const option=(id,label)=>`<option value="${id}">${label}</option>`;
  const fmtTime=t=>formatFlightTime(t);
  let selectedPatch=null,category="all",earnedOnly=false;
  const skins=['50s','80s','90s'];
  function artwork(id,klass=''){const skin=skins.includes(activeSkin)?activeSkin:'50s';return `<img class="patchArt ${klass}" src="patches/${skin}/${id}.png" width="96" height="96" alt="" draggable="false">`}
  const rankId=rank=>'rank-'+rank.toLowerCase().replaceAll(' ','-');

  function importProfile(name){
    const records=[],p=name?"rr-local."+name+".":"";
    for(const level of ['cadet','pilot']){
      for(const mission of PilotLog.missions){
        const best=bestRecord(name,mission,level);if(!best)continue;
        let stars=0;
        for(const v of ['booster','ship'])for(const o of boardOptions[mission]){
          const suffix=v+'-'+level+(mission==='tower'?'':mission==='sea'?'-'+o:mission==='station'?'-station':'-'+mission+'-'+o);
          const n=Math.max(0,Math.min(3,Number(store.get(p+'cc-stars-'+suffix))||0));
          stars=Math.max(stars,n);
          if(Number(store.get(p+'cc-best-'+suffix))>0)records.push({mission,level,stars:n,craft:v,option:o});
        }
        records.push({mission,level,stars});
        if(best.craft)records.push({mission,level,craft:best.craft,stars:0});
      }
      const c=loadRecord(p+'rr-record-v2-career-'+level);
      if(c?.missions===6)records.push({mission:'career',level,complete:true,flawless:Array.isArray(c.flights)&&c.flights.length===6&&c.flights.every(f=>f.state==='caught')});
      const cargo=Number(store.get(p+'rr-ascent-cargo-v1-'+level))||0;
      if(cargo>0)records.push({mission:'asteroids',cargo});
    }
    PilotLog.importHistory(name,records);
  }
  function secret(p,earned){return !!p.secret&&!earned}
  function detailMarkup(p,earned){return `<div class="patchDetailArt">${secret(p,earned)?'<span class="secretIcon" aria-hidden="true">?</span>':artwork(p.id)}</div><div><strong>${secret(p,earned)?'SECRET PATCH':p.name} · ${earned?'EARNED':'LOCKED'}</strong><p>${secret(p,earned)?'Discover this achievement through flight.':p.description}</p></div>`;}
  function show(){
    importProfile(pilot);
    const l=PilotLog.read(pilot),u=PilotLog.unlocked(l),count=u.size;
    const selected=PilotLog.patches.find(p=>p.id===selectedPatch && (category==='all'||category===p.group)&&(!earnedOnly||u.has(p.id)));
    const chosen=PilotLog.patches.filter(p=>(category==='all'||p.group===category)&&(!earnedOnly||u.has(p.id)));
    const patches=chosen.map(p=>{const earned=u.has(p.id),hidden=secret(p,earned),name=hidden?'Secret Patch':p.name;return `<button class="patch ${earned?'earned':'locked'} rarity-${p.rarity}" data-patch="${p.id}" aria-pressed="${selectedPatch===p.id}" aria-label="${name}, ${earned?'earned':'locked'}"><span class="patchIcon">${hidden?'<span class="secretIcon" aria-hidden="true">?</span>':artwork(p.id)}</span><span class="patchName">${name}</span><small class="patchRarity">${hidden?'SECRET':p.rarity.toUpperCase()}</small><small>${earned?'EARNED':'LOCKED'}</small></button>`}).join('');
    const groups=['all',...PilotLog.categories];
    showPage('flight-log',`<div class="bar"><button data-action="logback">BACK</button><h2>${mark('log')}FLIGHT LOG</h2></div><section class="logIdentity"><span class="rankBadge">${artwork(rankId(PilotLog.rank(l)))}</span><div><h2>${pilot||'GUEST'}</h2><strong>${PilotLog.rank(l)}</strong><p>${count} / ${PilotLog.patches.length} PATCHES EARNED</p></div></section><div class="logProgress" role="progressbar" aria-label="Achievements earned" aria-valuemin="0" aria-valuemax="${PilotLog.patches.length}" aria-valuenow="${count}"><span style="width:${100*count/PilotLog.patches.length}%"></span></div><div class="logStats"><div><small>FLIGHTS LOGGED</small><b>${fmt(l.flights)}</b></div><div><small>LANDINGS / DOCKS</small><b>${fmt(l.landings)}</b></div><div><small>FLIGHT TIME</small><b>${fmtTime(l.seconds)}</b></div></div><h3 class="logHeading">MISSION PATCHES</h3><div class="patchFilters"><select id="patchCategory" aria-label="Achievement category">${groups.map(g=>`<option value="${g}" ${g===category?'selected':''}>${g==='all'?'ALL CATEGORIES':g.toUpperCase()}</option>`).join('')}</select><button id="patchEarned" aria-pressed="${earnedOnly}">${earnedOnly?'EARNED ONLY':'ALL PATCHES'}</button></div><section id="patchDetail" class="patchDetail" aria-live="polite" ${selected?'':'hidden'}>${selected?detailMarkup(selected,u.has(selected.id)):''}</section><div class="patchGrid">${patches}</div>${patches?'':'<p class="note">No earned patches in this category yet.</p>'}<p class="note">Flight Log is saved on this device. Existing best scores unlock qualifying patches; flight totals count newly logged flights.</p>`);
    $('patchCategory').addEventListener('change',e=>{category=e.target.value;selectedPatch=null;show();$('patchCategory').focus()});
    $('patchEarned').addEventListener('click',()=>{earnedOnly=!earnedOnly;selectedPatch=null;show();$('patchEarned').focus()});
  }
  function selectPatch(id){const p=PilotLog.patches.find(x=>x.id===id);if(!p)return;selectedPatch=id;const earned=PilotLog.unlocked(PilotLog.read(pilot)).has(id),detail=$('patchDetail');for(const b of hub.querySelectorAll('[data-patch]'))b.setAttribute('aria-pressed',String(b.dataset.patch===id));detail.hidden=false;detail.innerHTML=detailMarkup(p,earned);detail.scrollIntoView({block:'nearest',behavior:'smooth'})}
  function scopeTabs(){return `<div class="tabs boardScopes" role="group" aria-label="Leaderboard scope">${['worldwide','friends','challenges'].map(s=>`<button data-scope="${s}" aria-pressed="${s===boardScope}">${s.toUpperCase()}</button>`).join('')}</div>`}
  function friendsPanel(){const l=PilotLog.read(owner());return `<section class="socialPanel"><h3>FRIENDS</h3><form id="friendForm" class="socialForm"><label for="friendName">Pilot callsign</label><div class="inlineForm"><input id="friendName" name="friend" maxlength="18" placeholder="APOLLO-94" autocomplete="off" required><button type="submit">ADD</button></div><p class="socialFeedback" role="status" id="friendFeedback"></p></form>${l.friends.length?`<div class="friendList">${l.friends.map(n=>`<div><strong>${n}</strong><button data-unfriend="${n}" aria-label="Remove ${n}">REMOVE</button></div>`).join('')}</div>`:'<p class="note">Add a callsign to follow their available scores.</p>'}<p class="note">Saved on this device. Friends shown from local scores or available worldwide top-ten results; no invitations are sent.</p></section>`}
  function challengePage(tab,preserve){const scroll=preserve?$('lobby').scrollTop:0,l=PilotLog.read(owner());
    const rows=l.challenges.map(c=>`<section class="targetCard"><div class="targetHeading"><strong>${missionName(c.mission)}</strong><small class="${c.completed?'completed':''}">${c.completed?'COMPLETED':'OPEN'}</small></div><p>${c.level.toUpperCase()} · ${c.friend?'WITH '+c.friend:'PERSONAL TARGET'}</p><div class="targetScore"><b>${fmt(c.target)} ${c.mission==='asteroids'?'PTS':'SCORE'}</b><small>YOUR BEST ON THIS CHALLENGE: ${fmt(c.achieved)}</small></div><div class="logProgress"><span style="width:${100*Math.min(1,c.achieved/c.target)}%"></span></div><div class="targetActions"><button data-start-target="${c.id}">PLAY</button><button data-copy-target="${c.id}">COPY</button><button data-remove-target="${c.id}">REMOVE</button></div></section>`).join('');
    showPage('leaderboards',`<div class="bar"><button data-action="back">BACK</button><h2>${mark('board')}LEADERBOARD</h2></div>${scopeTabs()}<p class="boardNotice">Set a score to beat; copy the challenge and send it yourself. Progress is tracked on this device.</p><section class="socialPanel"><h3>NEW CHALLENGE</h3><form id="targetForm" class="socialForm"><label for="targetMission">Mission</label><select id="targetMission" name="mission">${boardMissions.map(m=>option(m,missionName(m))).join('')}</select><label for="targetLevel">Difficulty</label><select id="targetLevel" name="level">${option('overall','ANY DIFFICULTY')+option('cadet','CADET')+option('pilot','PILOT')}</select><label for="targetScore">Target score</label><input id="targetScore" name="target" inputmode="numeric" type="number" min="1" max="100000000" step="1" required placeholder="1000"><label for="targetFriend">Friend callsign (optional)</label><input id="targetFriend" name="friend" maxlength="18" autocomplete="off" placeholder="SCOTT"><button type="submit">CREATE CHALLENGE</button><p class="socialFeedback" role="status" id="targetFeedback"></p></form></section><div id="copyNotice" class="socialFeedback" role="status" hidden></div>${rows||'<p class="note">No challenges yet.</p>'}`);$('lobby').scrollTop=scroll;
  }
  function submit(e){const form=e.target;if(form.id!=='friendForm'&&form.id!=='targetForm')return;e.preventDefault();const f=new FormData(form);if(form.id==='friendForm'){const err=PilotLog.addFriend(owner(),f.get('friend'));if(err)$('friendFeedback').textContent=err;else leaderboard(boardFilter,true)}else{const err=PilotLog.addChallenge(owner(),{mission:f.get('mission'),level:f.get('level'),target:Number(f.get('target')),friend:f.get('friend')});if(err)$('targetFeedback').textContent=err;else leaderboard(boardFilter,true)}}
  function startTarget(id){const c=PilotLog.read(owner()).challenges.find(c=>c.id===id);if(!c)return;if(!fromPlay){pilot="";const o=loadRecord(prefKey());muted=o?.muted===true;guides=o?.guides!==false;ghostOn=o?.ghostOn!==false;updateSound()};if(c.level!=='overall')lvl=c.level;career=null;challenge=null;if(c.mission==='career')newCareer();else if(c.mission==='asteroids')AsteroidsUI.enter();else{tgt=c.mission;setup()}}
  async function copyTarget(id){const c=PilotLog.read(owner()).challenges.find(c=>c.id===id);if(!c)return;const text=`Retro Rockets challenge: ${missionName(c.mission)} · ${c.level.toUpperCase()} · reach ${fmt(c.target)} points${c.friend?' · '+c.friend:''}.`;const node=$('copyNotice');node.hidden=false;try{await navigator.clipboard.writeText(text);node.textContent='Challenge copied. Send it to your friend.'}catch{node.textContent='Copy this challenge: ';const area=document.createElement('textarea');area.value=text;area.readOnly=true;node.append(area);area.select()}}
  function friendNames(){return PilotLog.read(owner()).friends}
  function removeFriend(n){PilotLog.removeFriend(owner(),n);leaderboard(boardFilter,true)}
  function removeTarget(id){PilotLog.removeChallenge(owner(),id);leaderboard(boardFilter,true)}
  return {show,selectPatch,importProfile,scopeTabs,friendsPanel,challengePage,submit,startTarget,copyTarget,friendNames,removeFriend,removeTarget};
})();
