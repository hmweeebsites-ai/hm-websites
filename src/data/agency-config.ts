import type { AgencyConfig } from "@/lib/agency";
import { PACKAGES } from "@/lib/pricing";

/**
 * Built-in site configuration, used whenever the saved configuration cannot be read.
 * It adds no overrides, so pages show the defaults kept in the repo:
 * packages from `lib/pricing.ts`, copy from `lib/translations.ts`,
 * contact details from `lib/contact.ts` and projects from `lib/projects.ts`.
 */
export const defaultAgencyConfig: AgencyConfig = {
  packages: PACKAGES.map((p) => ({
    id: p.id, setup_aed: p.setup, monthly_aed: p.monthly, enabled: true,
    name_en: null, name_ar: null, description_en: null, description_ar: null, features_en: null, features_ar: null,
  })),
  copy: { en: {}, ar: {} },
  settings: {},
  portfolio: {},
};
