import { describe, it, expect } from 'vitest';
import { canSubmitDelivery, requestSchema, contactSettingsSchema } from '@/lib/order-delivery';
import { whatsappLink } from '@/lib/contact';
describe('order delivery rules', () => {
 it('requires a delivery method',()=>expect(canSubmitDelivery(null,'','')).toBe(false));
 it('opens the confirmed WhatsApp number with encoded order details',()=>{
  const u=new URL(whatsappLink('طلب Bakery — AED 130','971554448845'));
  expect(u.origin+u.pathname).toBe('https://wa.me/971554448845');
  expect(u.searchParams.get('text')).toBe('طلب Bakery — AED 130');
 });
 it('does not allow an unconfigured Instagram account',()=>expect(canSubmitDelivery('instagram','','')).toBe(false));
 it('allows configured Instagram',()=>expect(canSubmitDelivery('instagram','https://www.instagram.com/hm.websites/','')).toBe(true));
 it('requires a valid reply contact for dashboard orders',()=>{
  expect(canSubmitDelivery('dashboard','','')).toBe(false);
  expect(canSubmitDelivery('dashboard','','+971554448845')).toBe(true);
 });
 it('rejects destinations outside official Instagram or malformed phone numbers',()=>{
  expect(contactSettingsSchema.safeParse({whatsapp:'971554448845',instagram:'https://evil.test/hm'}).success).toBe(false);
  expect(contactSettingsSchema.safeParse({whatsapp:'abc',instagram:''}).success).toBe(false);
 });
 it('rejects requests without accepted terms and duplicate services',()=>{
  const v={id:'00000000-0000-4000-8000-000000000001',method:'dashboard',services:['ziina','ziina'],admin:null,plan:'after',form:{siteType:'menu',business:'Bakery',prefLang:'en',notes:'',domain:'',materialsDate:'2099-12-01'},replyContact:'+971554448845',accepted:true};
  expect(requestSchema.safeParse(v).success).toBe(false);
  expect(requestSchema.safeParse({...v,services:[],accepted:false}).success).toBe(false);
 });
});
