import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { orderInputSchema } from "./payment-rules";
import { availability, beginPayment, paymentView, saveOrder } from "./payments.server";

const site = () => {
  const url = new URL(getRequest().url);
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  return { hostname: url.hostname, origin: local ? url.origin : `https://${url.host}` };
};
const orderId = (d: unknown) => z.object({ orderId: z.string().max(64) }).parse(d);

/** Whether online payment is offered to this visitor (never reveals any key). */
export const getPaymentAvailability = createServerFn({ method: "GET" }).handler(async () => availability(site().hostname));

/** Saves a request with a server-calculated total so it can be paid online after delivery. Charges nothing. */
export const saveOrderForPayment = createServerFn({ method: "POST" })
  .inputValidator((d) => orderInputSchema.parse(d))
  .handler(async ({ data }) => saveOrder(data, site().hostname));

/** Returns Ziina's secure checkout address for a saved order. */
export const startPayment = createServerFn({ method: "POST" })
  .inputValidator(orderId)
  .handler(async ({ data }) => { const s = site(); return beginPayment(data.orderId, s.origin, s.hostname); });

/** Checks the payment with Ziina on the server and returns its confirmed status. */
export const getPaymentStatus = createServerFn({ method: "POST" })
  .inputValidator(orderId)
  .handler(async ({ data }) => paymentView(data.orderId, site().hostname));
