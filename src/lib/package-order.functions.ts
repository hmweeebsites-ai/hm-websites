import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { packageOrderSchema } from "./package-order";
export const submitPackageOrder = createServerFn({ method: "POST" })
  .inputValidator(d => packageOrderSchema.parse(d))
  .handler(async ({ data }) => {
    const { preparePackageOrder } = await import("./package-order.server");
    return preparePackageOrder(data, new URL(getRequest().url).origin);
  });
