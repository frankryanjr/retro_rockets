/* Retro Rockets online scores. No skin data is transmitted. Only a public API key is shipped. */
const RR=(()=>{
  const ENDPOINT="https://oieivdbdcoimyyprkmbr.supabase.co/functions/v1/retro-rockets";
  const PUBLISHABLE="sb_publishable_IOpFlxc32wcCD8zyRxUk1w_4UL6qozA";
  const MAX_STEPS=72000, queueKey="rr-online-pending-v1";
  let trace=null, queue=[], statuses=new Map(), profilePromises=new Map(), flushing=new Map();
  try{const saved=JSON.parse(localStorage.getItem(queueKey)||"[]");if(Array.isArray(saved))queue=saved.filter(q=>q&&typeof q.name==="string"&&Date.now()-q.time<172800000&&q.data).slice(-8)}catch{}
  function token(name){
    if(!name)return null;
    const k="rr-online-device-v1."+name;
    let t=store.get(k);
    if(!t||!/^[a-f0-9]{64}$/.test(t)){
      t=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");
      store.set(k,t);
    }
    return t;
  }
  function status(name,message,kind=""){
    statuses.set(name,{message,kind});
    if(typeof pilot!=="undefined"&&name===pilot)display();
  }
  function display(){
    const node=document.getElementById("rrOnlineStatus");
    if(!node)return;
    const st=statuses.get(pilot);
    node.textContent=st?.message||"";
    node.hidden=!st?.message;
  }
  async function api(action,data={},name="",timeout=18000){
    const headers={"Content-Type":"application/json","apikey":PUBLISHABLE};
    if(name)headers["x-rr-token"]=token(name);
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeout);
    try{
      const response=await fetch(ENDPOINT,{method:"POST",headers,body:JSON.stringify({action,...data,...(name?{name}:{})}),signal:ctrl.signal});
      const result=await response.json().catch(()=>({}));
      if(!response.ok){const e=new Error(result.error||"Online service unavailable");e.status=response.status;throw e}
      return result
    }finally{clearTimeout(timer)}
  }
  function register(name){
    if(!name)return Promise.resolve(null);
    if(profilePromises.has(name))return profilePromises.get(name);
    const p=api("register",{},name).then(x=>{
      if(!x.id)throw new Error("Online profile unavailable");
      status(name,"");return x
    }).catch(e=>{
      profilePromises.delete(name);
      status(name,e.status===409?"Name already in use online. Change pilot to claim a different name.":"Offline — personal scores stay on this device.","error");throw e
    });
    profilePromises.set(name,p);
    return p;
  }
  function begin(){trace=[]}
  function capture(dt,input){
    if(!trace)return;
    if(trace.length>=MAX_STEPS*2){trace=null;return}
    const mask=(input.left?1:0)|(input.right?2:0)|(input.thrust?4:0)|(input.half?8:0);
    trace.push(dt,mask);
  }
  function proof(s,seed){
    if(!trace||!trace.length||s.t>=599.9||!Number.isInteger(seed))return null;
    const bytes=new Uint8Array(trace.length/2*9),dv=new DataView(bytes.buffer);
    for(let i=0;i<trace.length;i+=2){
      const offset=i/2*9;dv.setFloat64(offset,trace[i],true);dv.setUint8(offset+8,trace[i+1]);
    }
    let raw="";for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return {version:1,seed,mission:s.m,craft:s.v,level:s.l,option:s.m==="sea"?s.sea:["mars","moon","asteroid"].includes(s.m)?s.pad:"",trace:btoa(raw)}
  }
  function persist(){
    // Compact retry queue, separate from the existing personal-best records. Large proofs remain in memory.
    try{
      const keep=[];let size=0;
      for(const q of [...queue].reverse()){
        const n=JSON.stringify(q).length;
        if(size+n>1500000||keep.length>=8)continue;
        keep.unshift(q);size+=n;
      }
      localStorage.setItem(queueKey,JSON.stringify(keep))
    }catch{}
  }
  function flush(name){
    if(!name)return Promise.resolve();
    if(flushing.has(name))return flushing.get(name);
    const work=(async()=>{
      try{
        await register(name);
        while(true){
          const q=queue.find(q=>q.name===name);
          if(!q)break;
          status(name,"Saving online score…");
          try{
            const r=await api("submit",q.data,name,25000);
            if(!Number.isSafeInteger(r.verifiedScore))throw new Error("Score acknowledgement missing");
            queue=queue.filter(x=>x!==q);persist();status(name,"Online best saved.");
          }catch(e){
            if([400,401,403,409,413,422].includes(e.status)){
              queue=queue.filter(x=>x!==q);persist();
              status(name,e.status===422?"Flight could not be verified; personal best saved locally.":e.message,"error");
            }else{
              status(name,"Online submission pending. Personal best saved locally.","error");break
            }
          }
        }
      }catch{}
    })().finally(()=>flushing.delete(name));
    flushing.set(name,work);
    return work
  }
  function submit(name,data){
    if(!name)return;
    if(data.kind==="mission"&&!data.flight||data.kind==="career"&&(!data.flights?.length||data.flights.some(p=>!p))){
      status(name,"Flight too long to rank online. Personal best saved locally.","error");return
    }
    // A replay contains inputs, not a user-supplied score. The server recomputes the score and ghost trajectory.
    queue.push({name,data,time:Date.now()});queue=queue.slice(-12);persist();void flush(name)
  }
  async function board(filter){
    const res=await api("board",{filter});
    if(!Array.isArray(res.rows))throw new Error("Rankings unavailable");
    return res.rows.filter(r=>r&&/^[A-Z0-9][A-Z0-9_-]{2,17}$/.test(r.callsign)&&["career","tower","sea","moon","mars","station","asteroid"].includes(r.mission)&&["cadet","pilot"].includes(r.difficulty)&&["booster","ship"].includes(r.craft)&&Number.isSafeInteger(r.score)&&r.score>0&&/^[a-f0-9-]{36}$/i.test(r.id)).map(r=>({name:r.callsign,mission:r.mission,record:{score:r.score,level:r.difficulty,craft:r.craft},onlineId:r.id}))
  }
  const ghost=id=>api("ghost",{id});
  addEventListener("online",()=>{if(typeof pilot!=="undefined"&&pilot)void flush(pilot)});
  return {register,display,begin,capture,proof,submit,board,ghost,flush}
})();
