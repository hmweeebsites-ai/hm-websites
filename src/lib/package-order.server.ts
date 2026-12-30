import { serviceClient } from "./backend.server";
import { buildPackageMessage } from "./order-message";
import { readAgencyConfig } from "./agency-public.server";
import { applyCopy, currentPackageTotals } from "./agency";
import { MAX_FILE_BYTES, type PackageOrder } from "./package-order";
import { ar, en } from "./translations";
import { orderReference } from "./payment-rules";
import { availability, beginPayment } from "./payments.server";

export function fileMatches(type: string, bytes: Uint8Array) {
  if (type === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (type === "image/png") return bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
  if (type === "image/webp") return Buffer.from(bytes.slice(0, 4)).toString() === "RIFF" && Buffer.from(bytes.slice(8, 12)).toString() === "WEBP";
  if (type === "application/pdf") return Buffer.from(bytes.slice(0, 5)).toString() === "%PDF-";
  return type === "text/plain" && !bytes.includes(0);
}
/** Public intake: validates limited files, keeps them private and only returns this submitted order's handoff. */
export async function preparePackageOrder(o: PackageOrder, origin: string) {
  const mode = await availability(new URL(origin).hostname);
  const db = serviceClient();
  // Customers are not signed in: without the service key this host cannot accept orders.
  if (!mode.enabled || !db) return { error: "unavailable" } as const;
  const config = await readAgencyConfig();
  const selected = config.packages.find(p => p.id === o.packageId);
  if (!selected) return { error: "unavailable" } as const;
  const bucket = db.storage.from("project-materials"); const paths: string[] = []; const links: string[] = [];
  try {
    const decoded = o.files.map(f => ({ ...f, bytes: Buffer.from(f.base64, "base64") }));
    if (decoded.some(f => !f.bytes.length || f.bytes.length > MAX_FILE_BYTES || !fileMatches(f.type, f.bytes))) return { error: "files" } as const;
    for (const f of decoded) {
      const path = `${o.id}/${crypto.randomUUID()}`;
      const upload = await bucket.upload(path, f.bytes, { contentType: f.type, upsert: false });
      if (upload.error) throw new Error("Upload failed");
      paths.push(path);
      const signed = await bucket.createSignedUrl(path, 7 * 24 * 60 * 60, { download: f.name.replace(/[^\p{L}\p{N}._ -]/gu, "_") });
      if (!signed.data?.signedUrl) throw new Error("File link failed");
      links.push(`${f.name}: ${signed.data.signedUrl}`);
    }
    const totals = currentPackageTotals(selected);
    const t=applyCopy(o.lang === "ar" ? ar : en, config.copy[o.lang]);
    const packageName=o.lang==="ar"?selected.name_ar:selected.name_en;
    if(packageName)t.packages.packageNames[o.packageId]=packageName;
    const text = buildPackageMessage(t, o, links, mode.enabled ? `${origin}/payment/${o.id}` : undefined, totals).split("\n").filter(line=>line!==t.packages.noPaid).join("\n");
    const saved = await db.from("payment_orders").insert({
      id: o.id, reference: orderReference(o.id), package_id: o.packageId,
      customer_name: o.name, customer_phone: o.phone, customer_email: o.email || null, project_details: o.details, materials_date: o.materialsDate,
      material_paths: paths, monthly_aed: totals.monthly, site_type: o.packageId,
      business_name: o.name, order_message: text, lang: o.lang, services: [], admin_option: null,
      setup_total_aed: totals.setup, amount_fils: totals.firstPayment * 100, test_mode: mode.test,
    });
    if (saved.error) throw new Error("Order save failed");
    const payment = await beginPayment(o.id, origin, new URL(origin).hostname);
    return { id: o.id, redirectUrl: "redirectUrl" in payment ? payment.redirectUrl : null } as const;
  } catch {
    if (paths.length) await bucket.remove(paths);
    return { error: "failed" } as const;
  }
}
