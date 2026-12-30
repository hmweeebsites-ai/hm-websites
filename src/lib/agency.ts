import { z } from "zod";
import { PACKAGES, type PackageId } from "./pricing";
import { en, type Dict } from "./translations";
/** The only account allowed into the dashboard; the database enforces it in `agency_access()`. */
export const OWNER_EMAIL="hm.weeebsites@gmail.com";
export type AccessLevel = "admin" | "editor" | "viewer";
export const canEditAgency = (level: AccessLevel) => level !== "viewer";
export const canManageAdmins = (level: AccessLevel) => level === "admin";
export const projectStatuses = ["new","reviewing","in_progress","completed","cancelled"] as const;
export type AgencyPackage = { id: PackageId; setup_aed: number; monthly_aed: number; enabled: boolean; name_en: string|null; name_ar: string|null; description_en: string|null; description_ar: string|null; features_en: string[]|null; features_ar: string[]|null };
export type SiteSettings = { name: string; phoneDisplay: string; whatsapp: string; email: string; instagram: string; logo: string; favicon: string; defaultLanguage: "ar"|"en"; currency: "AED"; seo: Record<string,{title:string;description:string}> };
export const siteSettingsSchema = z.object({name:z.string().trim().min(1).max(80),phoneDisplay:z.string().max(40),whatsapp:z.string().regex(/^[1-9]\d{7,14}$/),email:z.string().email(),instagram:z.union([z.literal(""),z.string().url().refine(v=>new URL(v).protocol==="https:")]),logo:z.string().max(200).refine(v=>!v||v.startsWith("/api/public/media/")||v.startsWith("https://")),favicon:z.string().max(200).refine(v=>!v||v.startsWith("/api/public/media/")||v.startsWith("https://")),defaultLanguage:z.enum(["ar","en"]),currency:z.literal("AED"),seo:z.record(z.object({title:z.string().max(120),description:z.string().max(300)}))});
export type CopyOverrides = Record<string,string|string[]>;
export type AgencyConfig = { packages: AgencyPackage[]; copy: { en: CopyOverrides; ar: CopyOverrides }; settings: Partial<SiteSettings>; portfolio: Record<string,Record<string,string|boolean|number>> };
export function flatCopy(obj: unknown, prefix=""): CopyOverrides {
 const out: CopyOverrides={};
 if (!obj || typeof obj!=="object") return out;
 for(const [k,v] of Object.entries(obj)) { const path=prefix?`${prefix}.${k}`:k; if(typeof v==="string"||Array.isArray(v)&&v.every(x=>typeof x==="string")) out[path]=v; else if(v&&typeof v==="object") Object.assign(out,flatCopy(v,path)); }
 return out;
}
export function applyCopy(base: Dict, overrides: CopyOverrides): Dict {
 // Copy objects recursively while preserving formatting functions in the defaults.
 const clone=(v: unknown): unknown => Array.isArray(v)?v.map(clone):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,clone(x)])):v;
 const copy=clone(base) as Dict;
 const allowed=flatCopy(base);
 for(const [path,value] of Object.entries(overrides)){ if(!(path in allowed))continue; const parts=path.split("."); let target=copy as unknown as Record<string,unknown>; for(const key of parts.slice(0,-1))target=target[key] as Record<string,unknown>; const key=parts.at(-1);if(key)target[key]=value; }
 return copy;
}
export const copyOverridesSchema=z.record(z.union([z.string().max(5000),z.array(z.string().max(5000)).max(50)])).refine(v=>Object.keys(v).length<=600&&Object.entries(v).every(([k,x])=>{const b=flatCopy(en)[k];return b!==undefined&&Array.isArray(b)===Array.isArray(x)}));
export function currentPackageTotals(p: Pick<AgencyPackage,"setup_aed"|"monthly_aed">){return {setup:p.setup_aed,monthly:p.monthly_aed,firstPayment:p.setup_aed+p.monthly_aed};}
export const packageEditSchema=z.object({id:z.enum(PACKAGES.map(p=>p.id) as [PackageId,...PackageId[]]),setup_aed:z.number().int().min(1).max(1000000),monthly_aed:z.number().int().min(0).max(1000000),enabled:z.boolean(),name_en:z.string().trim().min(1).max(100),name_ar:z.string().trim().min(1).max(100),description_en:z.string().max(1000),description_ar:z.string().max(1000),features_en:z.array(z.string().trim().min(1).max(300)).min(1).max(40),features_ar:z.array(z.string().trim().min(1).max(300)).min(1).max(40)}).refine(p=>p.id==="qr-ordering"||p.monthly_aed===0);
export const adminReadSchema=z.object({section:z.enum(["overview","orders","customers","packages","payments","subscriptions","content","files","settings","users","reports"]),search:z.string().max(100).default(""),status:z.string().max(30).default(""),phone:z.string().max(20).default(""),page:z.number().int().min(0).max(100000).default(0),tests:z.boolean().default(false)});
export type AdminRead=z.infer<typeof adminReadSchema>;
export const adminCommandSchema=z.discriminatedUnion("action",[
 z.object({action:z.literal("order"),id:z.string().uuid(),status:z.enum(projectStatuses),notes:z.string().max(10000)}),
 z.object({action:z.literal("package"),value:packageEditSchema}),
 z.object({action:z.literal("copy"),lang:z.enum(["ar","en"]),value:copyOverridesSchema}),
 z.object({action:z.literal("settings"),value:siteSettingsSchema}),
 z.object({action:z.literal("portfolioOrder"),slugs:z.array(z.string().regex(/^[a-z0-9-]{1,80}$/)).min(1).max(100)}),
 z.object({action:z.literal("portfolioRemove"),slug:z.string().regex(/^[a-z0-9-]{1,80}$/),builtIn:z.boolean()}),
 z.object({action:z.literal("portfolio"),slug:z.string().regex(/^[a-z0-9-]{1,80}$/),value:z.object({name:z.string().min(1).max(100),url:z.string().url().refine(v=>new URL(v).protocol==="https:"),group:z.enum(["store","business","menu","other"]),category:z.string().max(100),description:z.string().max(1000),overview:z.string().max(2000),category_ar:z.string().max(100),description_ar:z.string().max(1000),overview_ar:z.string().max(2000),image:z.string().max(300).refine(v=>v.startsWith("/")&&!v.startsWith("//")||v.startsWith("https://")),enabled:z.boolean()})}),
 z.object({action:z.literal("subscription"),id:z.string().uuid(),renewal:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),expires:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),notes:z.string().max(2000)}),
 z.object({action:z.literal("verify"),id:z.string().uuid()}),
 z.object({action:z.literal("orderFileDelete"),id:z.string().uuid()}),
 z.object({action:z.literal("fileDelete"),id:z.string().uuid()}),
 z.object({action:z.literal("fileFolder"),id:z.string().uuid(),folder:z.string().max(80)})
]);
export type AdminCommand=z.infer<typeof adminCommandSchema>;
export function subscriptionState(expires:string,paid:boolean,today=new Date().toISOString().slice(0,10)){return !paid?"pending":expires<today?"expired":"active";}
export const safeCsvCell=(value:unknown)=>{const text=value==null?"":typeof value==="object"?JSON.stringify(value):String(value);return `"${(/^[\s]*[=+@-]/.test(text)?"'":"")+text.replace(/"/g,'""')}"`;};
export function rowsCsv(rows: Record<string,unknown>[]){ const columns=Array.from(new Set(rows.flatMap(r=>Object.keys(r))));return "\ufeff"+[columns.map(safeCsvCell).join(","),...rows.map(r=>columns.map(k=>safeCsvCell(r[k])).join(","))].join("\r\n"); }

export function agencySeoMeta(path:string,config?:AgencyConfig){const seo=config?.settings.seo?.[path];return seo?[...(seo.title?[{title:seo.title},{property:"og:title",content:seo.title}]:[]),...(seo.description?[{name:"description",content:seo.description},{property:"og:description",content:seo.description}]:[])]:[];}
