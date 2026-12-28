/** Single source of truth for all prices (AED). Edit here only. */
export const BASE_PRICE = 100;
export const SERVICES = [
  { id: "ziina", price: 40 },
  { id: "domain", price: 20 },
  { id: "orders", price: 30 },
  { id: "stats", price: 15 },
  { id: "inventory", price: 20 },
] as const;
export const ADMIN_OPTIONS = [
  { id: "products", price: 20 },
  { id: "advanced", price: 40 },
] as const;
export const SUBSCRIPTION = { price: 30, months: 2, annual: 180 };

export type ServiceId = (typeof SERVICES)[number]["id"];
export type AdminId = (typeof ADMIN_OPTIONS)[number]["id"];
export type PaymentPlan = "deposit" | "after";

export function calcTotals(services: ServiceId[], admin: AdminId | null) {
  const extras = SERVICES.filter((s) => services.includes(s.id)).reduce((n, s) => n + s.price, 0);
  const adminPrice = ADMIN_OPTIONS.find((a) => a.id === admin)?.price ?? 0;
  const setup = BASE_PRICE + extras + adminPrice;
  return {
    setup,
    firstPayment: setup + SUBSCRIPTION.price,
    annual: SUBSCRIPTION.annual,
    domainPending: services.includes("domain"),
  };
}

/** Oman National Day offer: 20% off the base website package only (add-ons, subscription and domain fees excluded). */
export const OMAN_OFFER = { percent: 20 };
export const omanOfferPrice = (base = BASE_PRICE) => Math.round(base * (100 - OMAN_OFFER.percent)) / 100;

/** Current approved packages. Legacy calculations above only support existing orders. */
export const PACKAGES = [
  { id: "showcase", service: "website", setup: 130, monthly: 0 },
  { id: "business", service: "website", setup: 210, monthly: 0 },
  { id: "premium", service: "website", setup: 310, monthly: 0 },
  { id: "qr-menu", service: "menu", setup: 70, monthly: 0 },
  { id: "qr-ordering", service: "menu", setup: 150, monthly: 20 },
] as const;
export type PackageId = (typeof PACKAGES)[number]["id"];
export const packageById = (id: string) => PACKAGES.find(p => p.id === id);
export function packageTotals(id: PackageId) {
  const p = packageById(id)!;
  return { setup: p.setup, monthly: p.monthly, firstPayment: p.setup + p.monthly };
}
