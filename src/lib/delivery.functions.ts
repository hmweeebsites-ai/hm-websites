import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
import { requestSchema, contactSettingsSchema, statusSchema } from './order-delivery';
import { calcTotals } from './pricing';
import { contact } from './contact';
function publicClient() {
  const url=process.env['SUPABASE_URL']; const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
  if(!url || !key) throw new Error('Service unavailable');
  return createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_') && h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
}
export const getContacts=createServerFn({method:'GET'}).handler(async()=>{
 const {data,error}=await publicClient().from('contact_settings').select('whatsapp,instagram').eq('id',true).single();
 if(error) throw new Error(error.message); return data ?? {whatsapp:contact.whatsapp,instagram:contact.instagram};
});
export const submitRequest=createServerFn({method:'POST'}).inputValidator(v=>requestSchema.parse(v)).handler(async({data})=>{
 const totals=calcTotals(data.services,data.admin);
 const {error}=await publicClient().from('website_requests').insert({id:data.id,business:data.form.business,reply_contact:data.replyContact,language:data.form.prefLang,details:{...data.form,services:data.services,admin:data.admin,plan:data.plan,method:data.method,policyVersion:'2026-11-28'},items:[],setup_total:totals.setup,first_payment:totals.firstPayment,annual_subscription:totals.annual,accepted_terms:true,status:'new'});
 if(error && error.code !== '23505') throw new Error(error.message);
 return {id:data.id};
});
export const getAdminRequests=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({page:z.number().int().min(0)}).parse(v)).handler(async({context,data})=>{
 const {data:allowed,error:roleError}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(roleError || !allowed) return {allowed:false as const,rows:[],count:0};
 const {data:rows,error,count}=await context.supabase.from('website_requests').select('*',{count:'exact'}).order('created_at',{ascending:false}).range(data.page*25,data.page*25+24);
 if(error) throw new Error(error.message); return {allowed:true as const,rows:rows??[],count:count??0};
});
export const updateStatus=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({id:z.string().uuid(),status:statusSchema}).parse(v)).handler(async({context,data})=>{
 const {data:allowed,error:roleError}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(roleError || !allowed)throw new Error('Forbidden');
 const {error,data:row}=await context.supabase.from('website_requests').update({status:data.status}).eq('id',data.id).select('id').single();if(error || !row)throw new Error(error?.message??'Not found');return {ok:true};
});
export const updateContacts=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(v=>contactSettingsSchema.parse(v)).handler(async({context,data})=>{
 const {data:allowed,error:roleError}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(roleError || !allowed)throw new Error('Forbidden');
 const {error}=await context.supabase.from('contact_settings').update(data).eq('id',true).select('id').single();if(error)throw new Error(error.message);return {ok:true};
});
