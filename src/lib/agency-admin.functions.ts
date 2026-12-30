import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminReadSchema,adminCommandSchema } from "./agency";
export const getAdminData=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>adminReadSchema.parse(v)).handler(async({data,context})=>{const {adminData}=await import("./agency-admin.server");return adminData(context.supabase,data);});
export const changeAdminData=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>adminCommandSchema.parse(v)).handler(async({data,context})=>{const {adminCommand}=await import("./agency-admin.server");return adminCommand(context.supabase,context.userId,data);});
export const getAdminFiles=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({orderId:z.string().uuid().nullable(),mediaId:z.string().uuid().nullable()}).parse(v)).handler(async({data,context})=>{const {adminFile}=await import("./agency-admin.server");return adminFile(context.supabase,data.orderId,data.mediaId);});
export const uploadAdminMedia=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({name:z.string().min(1).max(120),type:z.enum(["image/jpeg","image/png","image/webp","application/pdf","text/plain"]),base64:z.string().min(1).max(2796204).regex(/^[A-Za-z0-9+/]*={0,2}$/),folder:z.string().max(80),publish:z.boolean()}).parse(v)).handler(async({data,context})=>{
 const {adminLevel}=await import("./agency-admin.server");const level=await adminLevel(context.supabase);if(level==="viewer")throw new Error("View-only access");
 const {fileMatches}=await import("./package-order.server");const bytes=Buffer.from(data.base64,"base64");if(!bytes.length||bytes.length>2097152||!fileMatches(data.type,bytes)||data.publish&&!data.type.startsWith("image/"))throw new Error("Unsupported file");
 const bucket=data.publish?"agency-website-images":"agency-private-media";const path=`${context.userId}/${crypto.randomUUID()}`;
 const uploaded=await context.supabase.storage.from(bucket).upload(path,bytes,{contentType:data.type});if(uploaded.error)throw new Error("Upload failed");
 const row=await context.supabase.from("agency_media").insert({name:data.name,path,bucket,mime_type:data.type,folder:data.folder}).select("id").single();if(row.error)throw new Error("Media record could not be saved");return {id:row.data.id,url:data.publish?`/api/public/media/${row.data.id}`:null};
});

/** Ziina connection status for the dashboard. Never returns a token or secret. */
export const getPaymentSettings=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const host=new URL(getRequest().url).hostname;let level;
 try{const {adminLevel}=await import("./agency-admin.server");level=await adminLevel(context.supabase);}catch(e){const ref=e instanceof Error?/\((access\/[A-Za-z0-9]{1,10})\)$/.exec(e.message)?.[1]:undefined;return ref?{error:"storage" as const,ref}:{error:"access" as const};}
 if(level==="admin"){const {enrolServerSecret}=await import("./backend.server");await enrolServerSecret();}
 try{const {paymentSettings}=await import("./payments.server");return {settings:await paymentSettings(context.supabase,host,level==="admin")};}catch(e){const ref=e instanceof Error&&/^(config|payments|save)\/[A-Za-z0-9]{1,10}$/.test(e.message)?e.message:"server/unknown";console.error("[payments] dashboard settings unavailable",ref);return {error:"storage" as const,ref};}
});
/** Full administrators only. The live switch is refused on the server until every requirement is met. */
export const changePaymentSwitch=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({name:z.enum(["enabled","live"]),on:z.boolean()}).parse(v)).handler(async({data,context})=>{const {adminLevel}=await import("./agency-admin.server");if(await adminLevel(context.supabase)!=="admin")throw new Error("Full administrator access required");const {setPaymentSwitch}=await import("./payments.server");return setPaymentSwitch(context.supabase,context.userId,data.name,data.on);});
export const testZiinaConnection=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).handler(async({context})=>{const {adminLevel}=await import("./agency-admin.server");if(await adminLevel(context.supabase)==="viewer")throw new Error("View-only access");const {testConnection}=await import("./payments.server");return testConnection(context.supabase);});
/** Full administrators only. Opens a Ziina test checkout that charges nothing; the result is confirmed by Ziina like any payment. */
export const startZiinaTestPayment=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({lang:z.enum(["ar","en"])}).parse(v)).handler(async({data,context})=>{const {adminLevel}=await import("./agency-admin.server");if(await adminLevel(context.supabase)!=="admin")throw new Error("Full administrator access required");const url=new URL(getRequest().url);const local=url.hostname==="localhost"||url.hostname==="127.0.0.1";const {startTestPayment}=await import("./payments.server");return startTestPayment(context.userId,local?url.origin:`https://${url.host}`,data.lang);});
