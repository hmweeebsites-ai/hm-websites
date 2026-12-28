import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database,Json } from "@/integrations/supabase/types";
import { canEditAgency,canManageAdmins,type AccessLevel,type AdminRead,type AdminCommand } from "./agency";
import { failureRef,retryRead } from "./payment-rules";
type Client=SupabaseClient<Database>;
export async function adminLevel(client:Client):Promise<AccessLevel>{const {data,error}=await retryRead(()=>client.rpc("agency_access"));
 // A backend hiccup is not a refusal: only a real answer without a role means "no access".
 if(error){console.error("[admin] access check failed",error.code,error.message);throw new Error(`Access check unavailable (${failureRef("access",error.code)})`);}
 if(!["admin","editor","viewer"].includes(data))throw new Error("Administrator access required");return data as AccessLevel;}
const assertResult=(r:{error:unknown})=>{if(r.error)throw new Error("Could not save the change");};
export async function adminData(client:Client,input:AdminRead){
 const access=await adminLevel(client);const start=input.page*25;const end=start+24;let rows:Record<string,Json>[]=[];let count=0;
 const stats=await client.rpc("agency_statistics");assertResult(stats);
 if(["orders","payments"].includes(input.section)){
  let q=client.from("payment_orders").select("id,reference,customer_name,customer_phone,customer_email,package_id,business_name,project_details,materials_date,amount_fils,monthly_aed,payment_status,project_status,internal_notes,material_paths,ziina_payment_intent_id,ziina_status,paid_at,test_mode,created_at",{count:"exact"}).eq("test_mode",input.tests).order("created_at",{ascending:false}).order("id",{ascending:false});
  if(input.status)q=q.eq(input.section==="payments"?"payment_status":"project_status",input.status);
  if(input.phone)q=q.eq("customer_phone",input.phone);
  if(input.search){const search=input.search.replace(/[,%()]/g," ");q=q.or(`customer_name.ilike.%${search}%,customer_phone.ilike.%${search}%,reference.ilike.%${search}%`);}
  const result=await q.range(start,end);assertResult(result);rows=result.data??[];count=result.count??0;
 }else if(input.section==="customers"){
  const r=await client.rpc("agency_customers",{search_text:input.search,page_offset:start});assertResult(r);rows=(r.data??[]) as Record<string,Json>[];count=start+rows.length+(rows.length===25?1:0);
 }else if(input.section==="subscriptions"){
  const r=await client.from("payment_orders").select("id,reference,customer_name,customer_phone,monthly_aed,payment_status,test_mode,agency_subscriptions(*)",{count:"exact"}).eq("package_id","qr-ordering").eq("test_mode",false).order("created_at",{ascending:false}).order("id").range(start,end);assertResult(r);rows=(r.data??[]).map(o=>{const subscription=Array.isArray(o.agency_subscriptions)?o.agency_subscriptions[0]:o.agency_subscriptions;return {...subscription,order_id:o.id,expires_on:subscription?.expires_on??"",renewal_due_on:subscription?.renewal_due_on??"",notes:subscription?.notes??"",payment_orders:{reference:o.reference,customer_name:o.customer_name,customer_phone:o.customer_phone,monthly_aed:o.monthly_aed,payment_status:o.payment_status,test_mode:o.test_mode}};});count=r.count??0;
 }else if(input.section==="files"&&input.status==="customer"){
  const r=await client.from("payment_orders").select("id,reference,customer_name,created_at,material_paths,test_mode",{count:"exact"}).not("material_paths","eq","{}").order("created_at",{ascending:false}).order("id").range(start,end);assertResult(r);rows=(r.data??[]).map(o=>({...o,name:`${o.reference} — ${o.customer_name??""}`,bucket:"project-materials",folder:"",mime_type:"Project files"}));count=r.count??0;
 }else if(input.section==="files"){
  const r=await client.from("agency_media").select("*",{count:"exact"}).order("created_at",{ascending:false}).order("id").range(start,end);assertResult(r);rows=r.data??[];count=r.count??0;
 }else if(input.section==="users"&&access==="admin"){
  const r=await client.from("admin_invitations").select("*").order("email").range(start,end);assertResult(r);rows=r.data??[];count=start+rows.length+(rows.length===25?1:0);
 }
 const [packages,content,activity]=await Promise.all([client.from("agency_packages").select("*").order("setup_aed"),client.from("site_content").select("key,value,updated_at").in("key",["copy.en","copy.ar","settings","portfolio"]),client.from("agency_activity").select("*").order("created_at",{ascending:false}).order("id").limit(15)]);
 for(const r of [packages,content,activity])assertResult(r);
 return {access,rows,count,statistics:stats.data,packages:packages.data??[],content:content.data??[],activity:activity.data??[]};
}
export async function adminCommand(client:Client,userId:string,command:AdminCommand){
 const level=await adminLevel(client);if(!canEditAgency(level))throw new Error("View-only access");
 switch(command.action){
  case "order": {const r=await client.from("payment_orders").update({project_status:command.status,internal_notes:command.notes}).eq("id",command.id).select("id").single();assertResult(r);break;}
  case "package": {const r=await client.from("agency_packages").update({...command.value,updated_at:new Date().toISOString()}).eq("id",command.value.id).select("id").single();assertResult(r);break;}
  case "copy":case "settings":{const key=command.action==="copy"?`copy.${command.lang}`:"settings";const r=await client.from("site_content").upsert({key,value:command.value as NonNullable<Json>,updated_at:new Date().toISOString()});assertResult(r);break;}
  case "portfolio":{const existing=await client.from("site_content").select("value").eq("key","portfolio").maybeSingle();assertResult(existing);const all=(existing.data?.value as Record<string,Json>??{});const before=all[command.slug];const order=before&&typeof before==="object"&&!Array.isArray(before)&&typeof before["order"]==="number"?{order:before["order"]}:{};const value={...all,[command.slug]:{...command.value,...order}};if(Object.keys(value).length>100)throw new Error("Portfolio limit reached");const r=await client.from("site_content").upsert({key:"portfolio",value,updated_at:new Date().toISOString()});assertResult(r);break;}
  case "portfolioOrder":case "portfolioRemove":{
   const existing=await client.from("site_content").select("value").eq("key","portfolio").maybeSingle();assertResult(existing);
   const value:Record<string,Json>={...(existing.data?.value as Record<string,Json>??{})};
   const entry=(slug:string):Record<string,Json>=>{const v=value[slug];return v&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,Json>:{};};
   if(command.action==="portfolioOrder")command.slugs.forEach((slug,i)=>{value[slug]={...entry(slug),order:i};});
   // Built-in projects are hidden so they can be restored; projects added in the dashboard are deleted.
   else if(command.builtIn)value[command.slug]={...entry(command.slug),enabled:false};
   else delete value[command.slug];
   if(Object.keys(value).length>100)throw new Error("Portfolio limit reached");
   const r=await client.from("site_content").upsert({key:"portfolio",value,updated_at:new Date().toISOString()});assertResult(r);break;}
  case "subscription":{const r=await client.from("agency_subscriptions").update({renewal_due_on:command.renewal,expires_on:command.expires,notes:command.notes}).eq("order_id",command.id).select("order_id").single();assertResult(r);break;}
  case "verify":{const r=await client.from("payment_orders").select("ziina_payment_intent_id").eq("id",command.id).single();assertResult(r);if(!r.data?.ziina_payment_intent_id)throw new Error("No Ziina transaction to verify");const {syncByIntentId}=await import("./payments.server");await syncByIntentId(r.data.ziina_payment_intent_id);break;}
  case "access":{
   if(!canManageAdmins(level))throw new Error("Full administrator access required");
   const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
   // Owner cannot revoke their own account, preventing accidental lockout.
   const current=await client.auth.getUser();if(current.data.user?.email?.toLowerCase()===command.email&&command.level!=="admin")throw new Error("You cannot downgrade your own access");
   const r=command.level==="revoke"?await supabaseAdmin.from("admin_invitations").delete().eq("email",command.email):await supabaseAdmin.from("admin_invitations").upsert({email:command.email,access_level:command.level});assertResult(r);
   // Verified users are resolved in a restricted database function, never by exposing the auth directory.
   const apply=await supabaseAdmin.rpc("apply_agency_invitation",{target_email:command.email});assertResult(apply);
   const log=await supabaseAdmin.from("agency_activity").insert({actor_id:userId,action:command.level,entity:"administrator",entity_id:command.email});assertResult(log);break;
  }
  case "orderFileDelete":{if(!canManageAdmins(level))throw new Error("Full administrator access required");const r=await client.from("payment_orders").select("material_paths").eq("id",command.id).single();assertResult(r);if(!r.data)throw new Error("Order not found");const {supabaseAdmin}=await import("@/integrations/supabase/client.server");if(r.data.material_paths.length){const removed=await supabaseAdmin.storage.from("project-materials").remove(r.data.material_paths);assertResult(removed);}const updated=await supabaseAdmin.from("payment_orders").update({material_paths:[]}).eq("id",command.id);assertResult(updated);const log=await supabaseAdmin.from("agency_activity").insert({actor_id:userId,action:"DELETE_FILES",entity:"payment_orders",entity_id:command.id});assertResult(log);break;}
  case "fileDelete":{if(!canManageAdmins(level))throw new Error("Full administrator access required");const r=await client.from("agency_media").select("bucket,path").eq("id",command.id).single();assertResult(r);if(!r.data)throw new Error("File not found");const del=await client.storage.from(r.data.bucket).remove([r.data.path]);assertResult(del);const removed=await client.from("agency_media").delete().eq("id",command.id);assertResult(removed);break;}
  case "fileFolder": {const r=await client.from("agency_media").update({folder:command.folder}).eq("id",command.id);assertResult(r);break;}
 }
 return {ok:true};
}
export async function adminFile(client:Client,orderId:string|null,mediaId:string|null){
 await adminLevel(client);let bucket="project-materials";let paths:string[]=[];
 if(orderId){const r=await client.from("payment_orders").select("material_paths").eq("id",orderId).single();assertResult(r);paths=r.data?.material_paths??[];}
 if(mediaId){const r=await client.from("agency_media").select("bucket,path").eq("id",mediaId).single();assertResult(r);if(r.data){bucket=r.data.bucket;paths=[r.data.path];}}
 return Promise.all(paths.map(async(path)=>{const r=await client.storage.from(bucket).createSignedUrl(path,300,{download:true});assertResult(r);return r.data!.signedUrl;}));
}
