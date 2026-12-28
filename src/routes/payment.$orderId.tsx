import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CircleAlert, CircleCheck, Clock } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { canSubmitPaidOrder } from "@/lib/payment-rules";
import { whatsappLink } from "@/lib/contact";
import { getPaymentStatus, startPayment } from "@/lib/payments.functions";

export const Route = createFileRoute("/payment/$orderId")({
  head: () => ({ meta: [{ title: "Payment status | HM.websites" }, { name: "robots", content: "noindex" }] }),
  component: PaymentStatusPage,
});

function PaymentStatusPage() {
  const { orderId } = Route.useParams();
  const { t } = useLang();
  const p = t.pay;
  const check = useServerFn(getPaymentStatus);
  // The status always comes from the server, which asks Ziina directly. While pending, re-check for about two minutes.
  const q = useQuery({
    queryKey: ["payment-status", orderId],
    queryFn: () => check({ data: { orderId } }),
    refetchInterval: (query) => (query.state.data?.status === "pending" && query.state.dataUpdateCount < 24 ? 5000 : false),
    refetchOnWindowFocus: true,
  });
  const v = q.data;
  const [error, setError] = useState("");
  const start = useServerFn(startPayment);
  const pay = useMutation({
    mutationFn: () => start({ data: { orderId } }),
    onMutate: () => setError(""),
    onSuccess: (r) => {
      if ("redirectUrl" in r && r.redirectUrl.startsWith("https://")) { window.location.assign(r.redirectUrl); return; }
      const code = "error" in r ? r.error : "failed";
      if (code === "paid") void q.refetch();
      setError(code === "paid" ? p.alreadyPaid : code === "unavailable" ? p.unavailable : p.startError);
    },
    onError: () => setError(p.startError),
  });
  const Icon = v?.status === "paid" ? CircleCheck : v?.status === "pending" ? Clock : CircleAlert;
  const btn = "eyebrow px-8 py-4 transition-opacity hover:opacity-80";

  return (
    <div className="mx-auto max-w-3xl px-6 pb-28 pt-16 md:px-10">
      <p className="eyebrow text-muted-foreground">{p.title}</p>
      {q.isPending ? <p role="status" className="mt-8 text-lg text-muted-foreground">{p.checking}</p>
        : q.isError ? <div className="mt-8"><p role="alert" className="text-lg">{p.checkError}</p><button onClick={() => q.refetch()} className={`${btn} mt-6 bg-foreground text-background`}>{p.check}</button></div>
        : !v ? <div className="mt-8"><p role="alert" className="text-lg">{p.notFound}</p><Link to="/" className={`${btn} mt-6 inline-block bg-foreground text-background`}>{p.home}</Link></div>
        : (
          <>
            <div className="mt-6 flex items-start gap-4">
              <Icon className={`mt-2 size-9 shrink-0 ${v.status === "failed" ? "text-destructive" : ""}`} />
              <div className="min-w-0">
                <h1 role="status" className="display text-5xl md:text-6xl">{p.st[v.status]}</h1>
                <p className="mt-4 text-lg text-muted-foreground">{p.stDesc[v.status]}</p>
              </div>
            </div>
            {v.test && <p className="mt-6 border border-foreground p-4 font-semibold">{p.testBadge}</p>}
            <dl className="mt-10 border-t border-border">
              {[[p.reference, v.reference], [p.amount, t.customize.aed(v.amountAed)],
                ...(v.status === "paid" ? [[p.txn, v.transactionRef ?? "-"], [p.paidAt, v.paidAt ? new Date(v.paidAt).toLocaleString() : "-"]] : [])].map(([k, val]) => (
                <div key={k} className="flex flex-wrap justify-between gap-2 border-b border-border py-4">
                  <dt className="text-muted-foreground">{k}</dt><dd dir="ltr" className="min-w-0 break-all font-medium">{val}</dd>
                </div>
              ))}
            </dl>
            {v.status !== "paid" && <p className="mt-6 text-sm text-muted-foreground">{p.includes}</p>}
            <div className="mt-10 flex flex-wrap gap-4">
              {canSubmitPaidOrder(v.status) && <a href={whatsappLink(v.whatsappText,v.whatsappNumber)} target="_blank" rel="noopener noreferrer" className={`${btn} bg-foreground text-background`}>{p.sendWa}</a>}
              {v.canPay && <button onClick={() => pay.mutate()} disabled={pay.isPending || pay.isSuccess && !error} className={`${btn} bg-foreground text-background disabled:opacity-60`}>{pay.isPending ? p.starting : p.payNow}</button>}
              {v.status === "pending" && <button onClick={() => q.refetch()} disabled={q.isFetching} className={`${btn} border border-foreground`}>{p.check}</button>}
            </div>
            {v.status !== "paid" && <p className="mt-6 text-sm text-muted-foreground">{v.canPay ? p.secure : p.unavailable}</p>}
            {error && <p role="alert" className="mt-4 font-medium text-destructive">{error}</p>}
          </>
        )}
    </div>
  );
}
