import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type Backend = SupabaseClient<Database>;

/** A server password shorter than this is ignored: it must be too long to guess. */
export const SERVER_SECRET_MIN = 32;
const hasServiceKey = () => !!process.env["SUPABASE_URL"] && !!process.env["SUPABASE_SERVICE_ROLE_KEY"];
const serverSecret = () => { const v = process.env["SERVER_ACCESS_SECRET"]; return v && v.length >= SERVER_SECRET_MIN ? v : null; };

function keyClient(extra?: Record<string, string>): Backend | null {
  const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { ...(extra ? { headers: extra } : {}), fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      // New-style keys are opaque strings, not bearer tokens.
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}

/**
 * Client for work done on behalf of signed-out customers (orders, files, Ziina confirmations).
 * Uses the service role key where the host has one; otherwise the publishable key plus the server
 * password, which the database checks (is_trusted_server). Null when neither exists. Never throws for a missing key.
 */
export function serviceClient(): Backend | null {
  if (hasServiceKey()) return supabaseAdmin as unknown as Backend;
  const secret = serverSecret();
  return secret ? keyClient({ "x-server-secret": secret }) : null;
}

/** Signed-out client with the publishable key: sees only what the public access rules allow. */
export const publicClient = (): Backend | null => keyClient();

/** On a host that has the service key, records the fingerprint of the server password so other hosts can use it. Never stores the password. */
export async function enrolServerSecret(): Promise<void> {
  const secret = serverSecret();
  if (!secret || !hasServiceKey()) return;
  try {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
    const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    const saved = await supabaseAdmin.from("server_access").select("secret_hash").maybeSingle();
    if (saved.data?.secret_hash === hash) return;
    const r = await supabaseAdmin.from("server_access").upsert({ id: true, secret_hash: hash, updated_at: new Date().toISOString() });
    if (r.error) console.error("[backend] could not record server password fingerprint", r.error.code);
  } catch { console.error("[backend] could not record server password fingerprint"); }
}
