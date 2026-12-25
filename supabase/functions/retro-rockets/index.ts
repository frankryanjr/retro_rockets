import {verifySubmission} from "./verify.mjs";

const url=Deno.env.get("SUPABASE_URL");
const modern=Deno.env.get("SUPABASE_SECRET_KEYS");
let secret="";
try{const keys=JSON.parse(modern||"{}");secret=keys.default||Object.values(keys)[0]||""}catch{}
const service=secret||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
const headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"apikey, content-type, x-rr-token","Content-Type":"application/json","Cache-Control":"no-store"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const error=(message,status=400)=>json({error:message},status);
const validName=(n)=>typeof n==="string"&&/^[A-Z0-9][A-Z0-9_-]{2,17}$/.test(n)&&n!=="GUEST";
const uuid=(x)=>typeof x==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const digest=async(s)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,"0")).join("");
class ApiError extends Error{status;constructor(message,status){super(message);this.status=status}}
async function rest(path,method="GET",body,prefer){
  const h={"apikey":service,"Content-Type":"application/json"};
  if(!service.startsWith("sb_secret_"))h.Authorization="Bearer "+service;
  if(prefer)h.Prefer=prefer;
  const r=await fetch(url+"/rest/v1/"+path,{method,headers:h,...(body===undefined?{}:{body:JSON.stringify(body)})});
  if(!r.ok){const e=await r.json().catch(()=>({}));if(e.code==="23505")throw new ApiError("Pilot name already in use on another device.",409);throw new ApiError("Score service is temporarily unavailable.",503)}
  if(r.status===204)return null;
  return await r.json();
}
const rpc=(name,body)=>rest("rpc/"+name,"POST",body);
async function limit(scope,count){
  if(!(await rpc("rr_take_rate",{p_scope:scope,p_limit:count})))throw new ApiError("Too many requests. Please try again later.",429);
}
async function requestBody(req){
  if(!req.body)throw new ApiError("Missing request",400);
  const reader=req.body.getReader(),chunks=[];let total=0;
  try{
    while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>3_100_000){await reader.cancel();throw new ApiError("Flight proof is too long to rank.",413)}chunks.push(value)}
  } finally {reader.releaseLock()}
  const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}
  try{return JSON.parse(new TextDecoder().decode(bytes))}catch{throw new ApiError("Invalid request",400)}
}
async function playerFor(req,name,ip){
  if(!validName(name))throw new ApiError("Choose a 3–18 character pilot name.",400);
  const token=req.headers.get("x-rr-token");
  if(!token||!/^[a-f0-9]{64}$/.test(token))throw new ApiError("Missing pilot device credential.",401);
  const hash=await digest(token);
  const rows=await rest("rr_players?select=id,callsign&device_token_hash=eq."+hash+"&limit=1");
  if(rows.length){
    if(rows[0].callsign!==name)throw new ApiError("Pilot credential does not match.",403);
    return rows[0];
  }
  await limit("registration:"+ip,60);
  const created=await rest("rr_players?select=id,callsign","POST",{callsign:name,device_token_hash:hash},"return=representation");
  return created[0]
}
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(req.method!=="POST")return error("POST required",405);
  if(!url||!service)return error("Score service is not configured.",503);
  try{
    const body=await requestBody(req);
    if(!body||typeof body!=="object")return error("Invalid request");
    // IP is rate-limited with a salted one-way hash. It is not retained as plain text.
    const rawIp=req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]||"unknown";
    const ip=await digest(service+"|"+rawIp);
    if(body.action==="board"){
      if(!["overall","cadet","pilot"].includes(body.filter))return error("Invalid filter");
      await limit("board:"+ip,600);
      const rows=await rpc("rr_rankings",{p_filter:body.filter});
      return json({rows});
    }
    if(body.action==="ghost"){
      if(!uuid(body.id))return error("Invalid replay");
      await limit("ghost:"+ip,300);
      const rows=await rest("rr_best_scores?select=mission,replay,rr_players(callsign)&id=eq."+body.id+"&limit=1");
      if(!rows.length)return error("Replay not found.",404);
      return json({name:rows[0].rr_players.callsign,mission:rows[0].mission,record:rows[0].replay});
    }
    if(body.action==="register"){
      await limit("profile:"+ip,200);
      const p=await playerFor(req,body.name,ip);
      return json({id:p.id,name:p.callsign})
    }
    if(body.action==="submit"){
      await limit("submission:"+ip,300);
      const p=await playerFor(req,body.name,ip);
      await limit("pilot:"+p.id,120);
      let verified;
      try{verified=verifySubmission(body)}catch{return error("This flight could not be verified.",422)}
      const {mission,record}=verified;
      const best=await rpc("rr_store_best",{p_player:p.id,p_mission:mission,p_difficulty:record.level,p_craft:record.craft,p_score:record.score,p_replay:record});
      return json({verifiedScore:record.score,best,mission});
    }
    return error("Unknown action",400);
  }catch(e){if(e instanceof ApiError)return error(e.message,e.status);console.error("Retro Rockets score endpoint failed");return error("Score service temporarily unavailable.",503)}
});
