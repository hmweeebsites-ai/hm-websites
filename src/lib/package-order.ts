import { z } from "zod";
import { PACKAGES, type PackageId } from "./pricing";
export const FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf", "text/plain"];
export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export function validProjectFiles(files: { size: number; type: string }[]) {
  return files.length <= 3 && files.every(f => f.size > 0 && f.size <= MAX_FILE_BYTES && FILE_TYPES.includes(f.type));
}
export const packageOrderSchema = z.object({
  id: z.string().uuid(), packageId: z.enum(PACKAGES.map(p => p.id) as [PackageId, ...PackageId[]]),
  lang: z.enum(["ar", "en"]), name: z.string().trim().min(1).max(120),
  email: z.union([z.literal(""), z.string().email().max(254)]).optional(),
  phone: z.string().trim().regex(/^\+?[1-9]\d{7,14}$/), details: z.string().trim().min(1).max(2000),
  materialsDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(d => {
    const date = new Date(`${d}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === d && d >= new Date().toISOString().slice(0, 10);
  }),
  accepted: z.literal(true),
  files: z.array(z.object({ name: z.string().min(1).max(120), type: z.enum(["image/jpeg", "image/png", "image/webp", "application/pdf", "text/plain"]), base64: z.string().min(1).max(2796204).regex(/^[A-Za-z0-9+/]*={0,2}$/) })).max(3),
});
export type PackageOrder = z.infer<typeof packageOrderSchema>;
