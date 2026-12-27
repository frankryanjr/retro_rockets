import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {newFlight,step,seeded} from '../supabase/functions/retro-rockets/physics.mjs';
const html=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const core=html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const box=vm.createContext({});vm.runInContext(core+'\nthis.physics={newFlight,step,seeded};',box);
for(const mission of ['tower','sea','moon','mars','station','asteroid']){
  const option=({sea:'calm',moon:'large',mars:'large',asteroid:'large'})[mission]||'';
  for(const difficulty of ['cadet','pilot'])for(const craft of ['booster','ship'])for(const [input,expected] of [[{thrust:true},2],[{half:true},1],[{},0]]){
    const old=newFlight(craft,difficulty,mission,option,seeded(1),1),next=newFlight(craft,difficulty,mission,option,seeded(1)),client=box.physics.newFlight(craft,difficulty,mission,option,box.physics.seeded(1));
    const dt=.02;step(old,input,dt);step(next,input,dt);box.physics.step(client,input,dt);
    assert(Math.abs(next.tank-next.fuel-dt*expected)<1e-8,mission+' fuel');
    assert(Math.abs(old.tank-old.fuel-dt*expected/2)<1e-8,mission+' legacy');
    assert.equal(next.fuel,client.fuel);assert.equal(next.x,client.x);assert.equal(next.y,client.y);
    assert.equal(next.x,old.x);assert.equal(next.y,old.y); // no change to physical thrust
  }
}
const els={clockLabel:{},clockValue:{},flightClock:{}};
const timer=html.match(/function formatFlightTime\(seconds\)\{[^\n]+\nfunction updateFlightClock\(\)\{[^\n]+/)[0];
const time=vm.createContext({career:null,playing:true,flightElapsed:65.9,$:id=>els[id]});vm.runInContext(timer+'\nthis.tick=updateFlightClock;',time);
time.tick();assert.equal(els.clockValue.textContent,'01:05');assert.equal(els.clockLabel.textContent,'TIME');
time.career={elapsed:100.4};time.tick();assert.equal(els.clockValue.textContent,'02:46');assert.equal(els.clockLabel.textContent,'TOTAL');
time.playing=false;time.career.elapsed+=time.flightElapsed;time.tick();assert.equal(els.clockValue.textContent,'02:46');
time.flightElapsed=0;time.playing=true;time.tick();assert.equal(els.clockValue.textContent,'02:46');
assert(html.includes('flightElapsed=s.t;if(career)career.elapsed='));assert(html.includes('if(!paused&&!exampleActive)'));assert(html.includes('.ascentActive #flightClock{display:none!important}'));assert(html.includes('Total flight time: '));
console.log('All six landing missions, both difficulties and craft: double fuel consumption; identical client/server physics, no burn without thrust. Cumulative timer freezes and resumes correctly.');
