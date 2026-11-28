import { z } from 'zod';
export const receptionMethods = ['whatsapp', 'instagram', 'dashboard'] as const;
export type ReceptionMethod = typeof receptionMethods[number];
export type OrderReception = { method: ReceptionMethod | null; whatsapp: string; instagram: string; adminEmail: string };
export const businessPhone = z.string().trim().regex(/^\+?[1-9]\d{7,14}$/);
export const businessInstagram = z.string().trim().url().refine(v => {try {const u = new URL(v);return u.protocol === 'https:' && ['instagram.com','www.instagram.com'].includes(u.hostname) && /^\/[A-Za-z0-9._]+\/?$/.test(u.pathname) && !u.search && !u.hash;} catch {return false;}});
export function isReceptionValid(r: OrderReception) {
 if (r.method === 'whatsapp') return businessPhone.safeParse(r.whatsapp).success;
 if (r.method === 'instagram') return businessInstagram.safeParse(r.instagram).success;
 if (r.method === 'dashboard') return z.string().trim().email().safeParse(r.adminEmail).success;
 return false;
}
