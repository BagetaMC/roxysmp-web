import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";

const SUPABASE_URL = "https://iohdbruynxfvgchhhiht.supabase.co";
const EMAILJS_URL = "https://api.emailjs.com/api/v1.0/email/send";
const EMAILJS_SERVICE_ID = "service_foh7tgn";
const EMAILJS_PUBLIC_KEY = "VVh5GHwDmXAkjNNor";
const VERIFY_TEMPLATE_ID = "template_flp7pxs";
const RESET_TEMPLATE_ID = "template_rcifsh4";
const DEFAULT_REDIRECT = "https://bagetamc.github.io/roxysmp-web/ucet-supabase.html";
const MAX_BODY_BYTES = 32_768;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

async function readBodyLimited(req: Request): Promise<string> {
  const reader = req.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new Error("PAYLOAD_TOO_LARGE");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

function validEmail(value: unknown): value is string {
  return typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function safeRedirect(value: unknown): string {
  if (typeof value !== "string" || value.length > 1000) return DEFAULT_REDIRECT;
  try {
    const url = new URL(value);
    const allowedPath =
      url.pathname === "/roxysmp-web/ucet-supabase.html" ||
      url.pathname === "/roxysmp-web/profil-supabase.html";
    if (
      url.protocol !== "https:" ||
      url.hostname !== "bagetamc.github.io" ||
      url.username ||
      url.password ||
      !allowedPath
    ) return DEFAULT_REDIRECT;
    return url.toString();
  } catch {
    return DEFAULT_REDIRECT;
  }
}

function verificationUrl(tokenHash: unknown, type: string, redirect: string): string {
  if (typeof tokenHash !== "string" || tokenHash.length < 16 || tokenHash.length > 200) {
    throw new Error("INVALID_TOKEN_HASH");
  }
  const url = new URL("/auth/v1/verify", SUPABASE_URL);
  url.searchParams.set("token", tokenHash);
  url.searchParams.set("type", type);
  url.searchParams.set("redirect_to", redirect);
  return url.toString();
}

async function sendEmail(
  templateId: string,
  params: Record<string, string>,
  privateKey: string,
): Promise<void> {
  const response = await fetch(EMAILJS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: templateId,
      user_id: EMAILJS_PUBLIC_KEY,
      accessToken: privateKey,
      template_params: params,
    }),
  });
  if (!response.ok) {
    console.error("EmailJS delivery rejected", { status: response.status });
    throw new Error("EMAIL_PROVIDER_REJECTED");
  }
}

async function handleHook(event: Record<string, any>, privateKey: string): Promise<void> {
  const user = event.user;
  const data = event.email_data;
  if (!user || !data || !validEmail(user.email)) throw new Error("INVALID_HOOK_PAYLOAD");

  const action = data.email_action_type;
  const redirect = safeRedirect(data.redirect_to);
  const nickValue = user.user_metadata?.minecraft_nick;
  const minecraftNick =
    typeof nickValue === "string" && /^[A-Za-z0-9_]{3,16}$/.test(nickValue)
      ? nickValue
      : "hráči";

  if (
    action === "signup" ||
    action === "invite" ||
    action === "magiclink" ||
    action === "email" ||
    action === "reauthentication"
  ) {
    const url = verificationUrl(data.token_hash, action, redirect);
    await sendEmail(VERIFY_TEMPLATE_ID, {
      to_email: user.email,
      minecraft_nick: minecraftNick,
      verification_url: url,
    }, privateKey);
    return;
  }

  if (action === "recovery") {
    const url = verificationUrl(data.token_hash, "recovery", redirect);
    await sendEmail(RESET_TEMPLATE_ID, {
      to_email: user.email,
      reset_url: url,
    }, privateKey);
    return;
  }

  if (action === "email_change") {
    const currentHash = data.token_hash_new;
    const newHash = data.token_hash;
    const currentToken = data.token;
    const newEmail = user.new_email;

    if (!validEmail(newEmail)) throw new Error("INVALID_NEW_EMAIL");

    if (
      typeof currentHash === "string" &&
      currentHash.length >= 16 &&
      typeof currentToken === "string" &&
      currentToken.length >= 6
    ) {
      await sendEmail(VERIFY_TEMPLATE_ID, {
        to_email: user.email,
        minecraft_nick: minecraftNick,
        verification_url: verificationUrl(currentHash, "email_change", redirect),
      }, privateKey);
      await new Promise((resolve) => setTimeout(resolve, 1100));
    }

    const effectiveNewHash =
      typeof newHash === "string" && newHash.length >= 16 ? newHash : currentHash;
    await sendEmail(VERIFY_TEMPLATE_ID, {
      to_email: newEmail,
      minecraft_nick: minecraftNick,
      verification_url: verificationUrl(effectiveNewHash, "email_change", redirect),
    }, privateKey);
    return;
  }

  // Notification-only action types require separate templates; they are not enabled in this setup.
  if (
    action === "password_changed_notification" ||
    action === "email_changed_notification" ||
    action === "phone_changed_notification" ||
    action === "identity_linked_notification" ||
    action === "identity_unlinked_notification" ||
    action === "mfa_factor_enrolled_notification" ||
    action === "mfa_factor_unenrolled_notification"
  ) {
    console.warn("Auth notification skipped: no dedicated EmailJS template configured", { action });
    return;
  }

  throw new Error("UNSUPPORTED_EMAIL_ACTION");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!(req.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    return json({ error: "Expected application/json" }, 415);
  }

  const declaredLength = Number(req.headers.get("content-length") || "0");
  if (declaredLength > MAX_BODY_BYTES) return json({ error: "Payload too large" }, 413);

  const hookSecret = Deno.env.get("SEND_EMAIL_HOOK_SECRET") || "";
  const emailjsPrivateKey = Deno.env.get("EMAILJS_PRIVATE_KEY") || "";
  if (!hookSecret || !emailjsPrivateKey) {
    console.error("Required function secrets are not configured");
    return json({ error: "Email hook is not configured" }, 500);
  }

  let rawBody: string;
  try {
    rawBody = await readBodyLimited(req);
  } catch (error) {
    if (error instanceof Error && error.message === "PAYLOAD_TOO_LARGE") {
      return json({ error: "Payload too large" }, 413);
    }
    return json({ error: "Invalid request body" }, 400);
  }

  try {
    const webhook = new Webhook(hookSecret.replace(/^v1,whsec_/, ""));
    const headers: Record<string, string> = {};
    for (const name of ["webhook-id", "webhook-timestamp", "webhook-signature"]) {
      const value = req.headers.get(name);
      if (!value) return json({ error: "Invalid signature" }, 401);
      headers[name] = value;
    }
    const event = webhook.verify(rawBody, headers) as Record<string, any>;
    await handleHook(event, emailjsPrivateKey);
    return new Response("{}", {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
    if (message.toLowerCase().includes("signature") || message.toLowerCase().includes("webhook")) {
      return json({ error: "Invalid signature" }, 401);
    }
    console.error("Supabase Send Email Hook failed", { code: message });
    return json({ error: "Email delivery failed" }, 500);
  }
});
