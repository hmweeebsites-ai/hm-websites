import { describe, it, expect } from 'vitest';
import { isReceptionValid, type OrderReception } from '@/lib/order-delivery';
import { buildOrderMessage } from '@/lib/order-message';
import { whatsappLink } from '@/lib/contact';
import { calcTotals } from '@/lib/pricing';
import { ar, en } from '@/lib/translations';
const empty: OrderReception={method:null,whatsapp:'',instagram:'',adminEmail:''};
const form={siteType:'menu' as const,business:'Client Bakery',prefLang:'en' as const,notes:'',domain:'',materialsDate:'2026-12-20'};
describe('client website order reception',()=>{
 it('requires exactly one reception choice',()=>expect(isReceptionValid(empty)).toBe(false));
 it('requires client WhatsApp number with country code',()=>{
  expect(isReceptionValid({...empty,method:'whatsapp'})).toBe(false);
  expect(isReceptionValid({...empty,method:'whatsapp',whatsapp:'+971501234567'})).toBe(true);
 });
 it('requires a business Instagram URL, not an unrelated destination',()=>{
  expect(isReceptionValid({...empty,method:'instagram'})).toBe(false);
  expect(isReceptionValid({...empty,method:'instagram',instagram:'https://evil.test/business'})).toBe(false);
  expect(isReceptionValid({...empty,method:'instagram',instagram:'https://www.instagram.com/client.bakery/'})).toBe(true);
 });
 it('requires owner email for later admin account setup',()=>{
  expect(isReceptionValid({...empty,method:'dashboard'})).toBe(false);
  expect(isReceptionValid({...empty,method:'dashboard',adminEmail:'owner@example.com'})).toBe(true);
 });
 for(const [method,config] of [['whatsapp',{whatsapp:'+971501234567'}],['instagram',{instagram:'https://www.instagram.com/client.bakery/'}],['dashboard',{adminEmail:'owner@example.com'}]] as const){
  it(`includes ${method} requirements in project message but always sends to HM WhatsApp`,()=>{
   const reception={...empty,method,...config};
   for(const t of [en,ar]){
    const message=buildOrderMessage(t,[],null,'after',{...form,reception});
    const url=new URL(whatsappLink(message));
    expect(url.hostname+url.pathname).toBe('wa.me/971554448845');
    expect(url.searchParams.get('text')).toContain(Object.values(config)[0]);
    expect(message).toContain(t.reception[method]);
   }
  });
 }
 it('does not introduce fees or alter existing live prices',()=>{
  expect(calcTotals([],null)).toEqual({setup:100,firstPayment:130,annual:180,domainPending:false});
  expect(calcTotals(['orders'],'products').firstPayment).toBe(180);
 });
 it('does not send unselected channel details',()=>{
  const message=buildOrderMessage(en,[],null,'after',{...form,reception:{...empty,method:'whatsapp',whatsapp:'+971501234567',instagram:'https://www.instagram.com/private.other/',adminEmail:'hidden@example.com'}});
  expect(message).not.toContain('hidden@example.com');expect(message).not.toContain('private.other');
 });
});
