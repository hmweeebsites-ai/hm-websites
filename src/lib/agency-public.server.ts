import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { retryRead } from "./payment-rules";
import { copyOverridesSchema, type AgencyConfig, type AgencyPackage } from "./agency";
export async function readAgencyConfig():Promise<AgencyConfig>{
 const key=process.env["SUPABASE_PUBLISHABLE_KEY"]!;
 const client=createClient<Database>(process.env["SUPABASE_URL"]!,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith("sb_")&&headers.get("Authorization")===`Bearer ${key}`)headers.delete("Authorization");headers.set("apikey",key);return fetch(input,{...init,headers});}}});
 const [packages,content]=await Promise.all([retryRead(()=>client.from("agency_packages").select("*").eq("enabled",true)),retryRead(()=>client.from("site_content").select("key,value").in("key",["copy.en","copy.ar","settings","portfolio"]))]);
 if(packages.error||content.error)throw new Error("Website configuration unavailable");
 const values=Object.fromEntries((content.data??[]).map(r=>[r.key,r.value]));
 return {packages:(packages.data??[]) as AgencyPackage[],copy:{en:copyOverridesSchema.parse(values["copy.en"]??{}),ar:copyOverridesSchema.parse(values["copy.ar"]??{})},settings:(values["settings"]??{}) as AgencyConfig["settings"],portfolio:(values["portfolio"]??{}) as AgencyConfig["portfolio"]};
}
