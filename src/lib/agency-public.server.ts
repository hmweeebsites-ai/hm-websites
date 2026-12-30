import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { defaultAgencyConfig } from "@/data/agency-config";
import { retryRead } from "./payment-rules";
import { copyOverridesSchema, type AgencyConfig, type AgencyPackage } from "./agency";

const READ_LIMIT_MS=4000;

async function readSaved():Promise<AgencyConfig>{
 const url=process.env["SUPABASE_URL"],key=process.env["SUPABASE_PUBLISHABLE_KEY"];
 if(!url||!key)throw new Error("backend not configured");
 const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith("sb_")&&headers.get("Authorization")===`Bearer ${key}`)headers.delete("Authorization");headers.set("apikey",key);return fetch(input,{...init,headers});}}});
 const [packages,content]=await Promise.all([retryRead(()=>client.from("agency_packages").select("*").eq("enabled",true)),retryRead(()=>client.from("site_content").select("key,value").in("key",["copy.en","copy.ar","settings","portfolio"]))]);
 if(packages.error||content.error)throw new Error("saved configuration unreadable");
 const values=Object.fromEntries((content.data??[]).map(r=>[r.key,r.value]));
 const copy=(v:unknown)=>{const p=copyOverridesSchema.safeParse(v??{});return p.success?p.data:{};};
 return {packages:(packages.data??[]) as AgencyPackage[],copy:{en:copy(values["copy.en"]),ar:copy(values["copy.ar"])},settings:(values["settings"]??{}) as AgencyConfig["settings"],portfolio:(values["portfolio"]??{}) as AgencyConfig["portfolio"]};
}

/** Saved public configuration. A failed or slow read falls back to the built-in defaults so public pages always render. */
export async function readAgencyConfig():Promise<AgencyConfig>{
 let timer:ReturnType<typeof setTimeout>|undefined;
 try{
  const saved=readSaved();
  saved.catch(()=>{}); // a late failure after the time limit must not surface as unhandled
  return await Promise.race([saved,new Promise<never>((_,fail)=>{timer=setTimeout(()=>fail(new Error("saved configuration timed out")),READ_LIMIT_MS);})]);
 }catch(e){
  console.error("[agency] using built-in site configuration:",e instanceof Error?e.message:"unknown error");
  return defaultAgencyConfig;
 }finally{clearTimeout(timer);}
}
