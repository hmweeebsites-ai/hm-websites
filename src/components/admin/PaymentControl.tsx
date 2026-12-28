import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, CreditCard, Lock, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { changePaymentSwitch, getPaymentSettings, startZiinaTestPayment, testZiinaConnection } from "@/lib/agency-admin.functions";
import { liveRequirements } from "@/lib/payment-rules";
import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

type Copy = ReturnType<typeof useLang>["t"]["admin"];
/** A settings read the server answered with a named failure. Thrown so the page retries by itself and keeps what it already shows. */
class SettingsFailure extends Error { constructor(readonly kind: "access" | "storage", readonly ref?: string) { super(kind); } }
/** Turns a failed request into the specific reason shown to the administrator. */
function failureText(c: Copy, e: unknown) {
  if (e instanceof SettingsFailure) return e.kind === "access" ? c.errAccess : c.errStorage;
  const m = e instanceof Error ? e.message : "";
  if (/unauthorized/i.test(m)) return c.errSession;
  if (/administrator access|view-only/i.test(m)) return c.errAccess;
  if (e instanceof TypeError || /failed to fetch|network|load failed/i.test(m)) return c.errNetwork;
  return c.errServer;
}

/** Ziina connection card. Shows status only; tokens and secrets never reach the browser. */
export function PaymentControl({ editable }: { editable: boolean }) {
  const { t, lang } = useLang();
  const c = t.admin;
  const qc = useQueryClient();
  const read = useServerFn(getPaymentSettings);
  const change = useServerFn(changePaymentSwitch);
  const test = useServerFn(testZiinaConnection);
  const q = useQuery({
    queryKey: ["agency-admin", "payment-settings"],
    queryFn: async () => { const r = await read(); if ("error" in r) throw new SettingsFailure(r.error, "ref" in r ? r.ref : undefined); return r.settings; },
    retry: (n, e) => n < 3 && !(e instanceof SettingsFailure && e.kind === "access"),
  });
  const withRef = (text: string, ref?: string) => (ref ? `${text} (${c.codeLabel} ${ref})` : text);
  const refresh = () => { void qc.invalidateQueries({ queryKey: ["agency-admin"] }); void qc.invalidateQueries({ queryKey: ["payment-availability"] }); };
  const flip = useMutation({
    mutationFn: (v: { name: "enabled" | "live"; on: boolean }) => change({ data: v }),
    onSuccess: (r) => { if ("error" in r) toast.error(r.error === "storage" ? withRef(c.errStorage, r.ref) : c.liveRefused, { duration: 12000 }); else toast.success(c.saved); refresh(); },
    onError: (e) => toast.error(failureText(c, e)),
  });
  const connection = useMutation({
    mutationFn: () => test(),
    onSuccess: (r) => {
      if (r.ok) toast.success(c.connectionOk);
      else toast.error(`${{ ok: c.connectionFailed, token_missing: c.connNoToken, rejected: c.connRejected, ziina_error: c.connZiinaError, timeout: c.connTimeout, unreachable: c.connUnreachable, storage: c.errStorage }[r.reason]}${r.status ? ` (${c.codeLabel} ${r.status})` : r.ref ? ` (${c.codeLabel} ${r.ref})` : ""}`, { duration: 12000 });
      refresh();
    },
    onError: (e) => toast.error(failureText(c, e)),
  });
  const startTest = useServerFn(startZiinaTestPayment);
  const testPay = useMutation({
    mutationFn: () => startTest({ data: { lang } }),
    onSuccess: (r) => { if ("redirectUrl" in r && r.redirectUrl.startsWith("https://")) window.location.assign(r.redirectUrl); else toast.error(c.testPayFailed, { duration: 12000 }); },
    onError: (e) => toast.error(failureText(c, e)),
  });
  const s = q.data;
  const loadError = withRef(failureText(c, q.error), q.error instanceof SettingsFailure ? q.error.ref : undefined);
  const row = "flex items-start justify-between gap-4";
  return <section aria-label={c.paymentSettings} className="h-fit rounded-2xl border border-border/70 bg-package-surface p-6 md:p-8">
    <CreditCard className="size-6 text-primary" />
    <h2 className="display mt-5 text-3xl">{c.paymentSettings}</h2>
    {q.isPending ? <p role="status" className="mt-5 text-sm">{c.loading}</p> : !s ? <div role="alert" className="mt-5 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
      <p className="font-semibold text-destructive">{loadError}</p>
      <Button type="button" variant="outline" size="sm" className="mt-4 rounded-full" disabled={q.isFetching} onClick={() => void q.refetch()}><RefreshCw className={q.isFetching ? "animate-spin" : ""} />{q.isFetching ? c.loading : c.retry}</Button>
    </div> : <>
      {q.isError && <p role="status" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-background p-3 text-xs text-muted-foreground">{c.staleSettings}<Button type="button" variant="outline" size="sm" className="rounded-full" disabled={q.isFetching} onClick={() => void q.refetch()}><RefreshCw className={q.isFetching ? "animate-spin" : ""} />{c.retry}</Button></p>}
      <dl className="mt-6 space-y-3 text-sm">
        <div className={row}><dt className="text-muted-foreground">{c.statusLabel}</dt><dd data-testid="ziina-status" className="text-end font-semibold">{!s.checks.token ? c.tokenMissing : s.connection === "ok" ? c.connected : s.connection === "failed" ? c.notConnected : c.untested}</dd></div>
        <div className={row}><dt className="text-muted-foreground">{c.modeLabel}</dt><dd data-testid="ziina-mode" className="text-end font-semibold text-primary">{!s.enabled ? c.ziinaOff : s.live ? c.modeLive : c.test}</dd></div>
      </dl>
      {s.enabled && !s.live && <p className="mt-3 text-xs text-muted-foreground">{c.previewOnly}</p>}

      <div className="mt-7 space-y-5 border-t border-border pt-6">
        <div className={row}><label htmlFor="ziina-on" className="min-w-0 text-sm"><span className="font-semibold">{c.ziinaOn}</span><span className="mt-1 block text-xs text-muted-foreground">{c.ziinaOnHint}</span></label>
          <Switch id="ziina-on" dir="ltr" checked={s.enabled} disabled={!s.canChange || flip.isPending} onCheckedChange={(on) => { if (on || window.confirm(c.ziinaOffConfirm)) flip.mutate({ name: "enabled", on }); }} /></div>
        <div className={row}><label htmlFor="ziina-live" className="min-w-0 text-sm"><span className="font-semibold">{c.liveSwitch}</span><span className="mt-1 block text-xs text-muted-foreground">{s.live ? c.live : c.liveOff}</span></label>
          <Switch id="ziina-live" dir="ltr" checked={s.live} disabled={!s.canChange || flip.isPending || (!s.live && s.missing.length > 0)} onCheckedChange={(on) => { if (window.confirm(on ? c.liveConfirm : c.liveOffConfirm)) flip.mutate({ name: "live", on }); }} /></div>
        {!s.canChange && <p className="text-xs text-muted-foreground">{c.adminOnly}</p>}
      </div>

      <div className="mt-7 border-t border-border pt-6">
        <h3 className="text-sm font-semibold">{c.checksTitle}</h3>
        {s.missing.length > 0 && <p className="mt-2 flex gap-2 text-xs text-muted-foreground"><Lock className="mt-0.5 size-3.5 shrink-0" />{c.liveLocked}</p>}
        <ul className="mt-4 space-y-3 text-sm">{liveRequirements.map((k) => <li key={k} data-done={s.checks[k]} className="flex gap-3">
          {s.checks[k] ? <Check className="mt-0.5 size-4 shrink-0 text-primary" /> : <X className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
          <span className={s.checks[k] ? "" : "text-muted-foreground"}>{c[`check_${k}`]}<span className="sr-only"> — {s.checks[k] ? c.done : c.notDone}</span></span>
        </li>)}</ul>
        {!s.checks.testPayment && s.checks.token && <div className="mt-5 rounded-xl border border-primary/30 bg-background p-4">
          <p className="text-xs leading-relaxed text-muted-foreground">{c.testPayHint}</p>
          <Button type="button" className="mt-4 w-full rounded-full" disabled={!s.canChange || testPay.isPending} aria-busy={testPay.isPending} onClick={() => testPay.mutate()}>{testPay.isPending && <RefreshCw className="animate-spin" />}{testPay.isPending ? c.testPayStarting : c.testPayStart}</Button>
        </div>}
      </div>

      <Button type="button" variant="outline" className="mt-7 w-full rounded-full" disabled={!editable || !s.checks.token || connection.isPending} aria-busy={connection.isPending} onClick={() => connection.mutate()}>{connection.isPending && <RefreshCw className="animate-spin" />}{connection.isPending ? c.testing : c.testConnection}</Button>
      <p className="mt-5 text-xs text-muted-foreground">{c.lastChecked}: <time dir="ltr">{s.connectionCheckedAt ? new Date(s.connectionCheckedAt).toLocaleString(lang) : c.never}</time></p>
      <p className="mt-2 text-xs text-muted-foreground">{c.lastSaved}: <time dir="ltr">{s.lastSaved ? new Date(s.lastSaved).toLocaleString(lang) : c.never}</time></p>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{c.paymentWarning}</p>
    </>}
  </section>;
}
