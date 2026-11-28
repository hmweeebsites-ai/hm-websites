import { z } from 'zod';
export const deliveryMethods = ['whatsapp', 'instagram', 'dashboard'] as const;
export type DeliveryMethod = typeof deliveryMethods[number];
export const requestSchema = z.object({
  id: z.string().uuid(), method: z.literal('dashboard'),
  services: z.array(z.enum(['ziina','domain','orders','stats','inventory'])).max(5).refine(v => new Set(v).size === v.length),
  admin: z.enum(['products','advanced']).nullable(), plan: z.enum(['after','deposit']),
  form: z.object({siteType:z.enum(['menu','ordering']), business:z.string().trim().min(1).max(200), prefLang:z.enum(['ar','en']), notes:z.string().max(4000), domain:z.string().max(253), materialsDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => !Number.isNaN(Date.parse(v)) && v >= new Date().toISOString().slice(0,10))}),
  replyContact:z.string().trim().min(3).max(200).refine(v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || /^\+?[\d ()-]{7,25}$/.test(v)),
  accepted:z.literal(true),
});
export const contactSettingsSchema = z.object({whatsapp:z.string().regex(/^[1-9]\d{7,14}$/), instagram:z.union([z.literal(''),z.string().url().refine(v => { const u = new URL(v); return u.protocol==='https:' && ['instagram.com','www.instagram.com'].includes(u.hostname) && /^\/[A-Za-z0-9._]+\/?$/.test(u.pathname) && !u.search && !u.hash; })])});
export const statusSchema = z.enum(['new','reviewing','in_progress','completed','cancelled']);
export function canSubmitDelivery(method: DeliveryMethod | null, instagram: string, replyContact: string) {
  return method !== null && (method !== 'instagram' || !!instagram) && (method !== 'dashboard' || requestSchema.shape.replyContact.safeParse(replyContact).success);
}
