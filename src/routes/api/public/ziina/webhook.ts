import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const ZIINA_IPS = ["3.29.184.186", "3.29.190.95", "20.233.47.127", "13.202.161.181"];

/** Ziina payment notifications. Signature is verified on the raw body, then the status is re-read from Ziina itself. */
export const Route = createFileRoute("/api/public/ziina/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { verifySignature, ziinaConfig } = await import("@/lib/ziina.server");
        const { webhookSecret, token } = ziinaConfig();
        if (!webhookSecret || !token) return new Response("Payments are not configured", { status: 503 });
        const raw = await request.text();
        if (!verifySignature(raw, request.headers.get("x-hmac-signature"), webhookSecret)) return new Response("Invalid signature", { status: 401 });
        const ip = request.headers.get("cf-connecting-ip");
        if (ip && !ZIINA_IPS.includes(ip)) console.warn(`[ziina] signed webhook from unlisted address ${ip}`);

        const { recordWebhookVerified, syncByIntentId } = await import("@/lib/payments.server");
        await recordWebhookVerified();
        let json: unknown;
        try { json = JSON.parse(raw); } catch { return new Response("Invalid body", { status: 400 }); }
        const parsed = z.object({ event: z.string(), data: z.object({ id: z.string().min(1).max(100) }).passthrough() }).safeParse(json);
        if (!parsed.success) return new Response("Invalid body", { status: 400 });
        if (parsed.data.event !== "payment_intent.status.updated") return new Response("ignored");
        try {
          await syncByIntentId(parsed.data.data.id);
          return new Response("ok");
        } catch (e) {
          console.error("[ziina] webhook processing failed", e);
          return new Response("Try again later", { status: 500 }); // Ziina retries
        }
      },
    },
  },
});
