# Supabase Auth + EmailJS setup

The Edge Function is deployed as `send-email` and is stored in this repository at
`supabase/functions/send-email/index.ts`.

## 1. EmailJS account

In EmailJS, open **Account → Security** and enable requests from non-browser applications.
The function uses the existing RoxySMP service and templates:

- Service: `service_foh7tgn`
- Verification: `template_flp7pxs`
- Password recovery: `template_rcifsh4`

Keep these template variables exactly as used by the existing templates:

- Verification: `to_email`, `minecraft_nick`, `verification_url`
- Password recovery: `to_email`, `reset_url`

The EmailJS private key must never be placed in this repository or frontend code.

## 2. Edge Function secrets

In Supabase Dashboard → Edge Functions → Secrets, add:

- `EMAILJS_PRIVATE_KEY`: the EmailJS **Private Key** from Account → API Keys.
- `SEND_EMAIL_HOOK_SECRET`: the complete secret generated in Authentication → Hooks. Keep the full `v1,whsec_...` value, including its prefix.

Do not send either value in chat, commit them to GitHub, or put them in browser code.

## 3. Auth Hook

In Supabase Dashboard → Authentication → Hooks:

1. Create a **Send Email** hook.
2. Select **HTTPS**.
3. Set URL to `https://iohdbruynxfvgchhhiht.supabase.co/functions/v1/send-email`.
4. Generate the hook secret and copy the complete value to the `SEND_EMAIL_HOOK_SECRET` Edge Function secret.
5. Save the hook.

The Edge Function verifies the Standard Webhooks signature before processing any email event. JWT verification is disabled on the function because the Auth Hook runs before a user JWT exists; signed webhook verification is mandatory instead.

## 4. Redirect URLs

In Authentication → URL Configuration:

- Site URL: `https://bagetamc.github.io/roxysmp-web/`
- Additional Redirect URLs: `https://bagetamc.github.io/roxysmp-web/**`

The function independently restricts redirects to the RoxySMP account and profile pages.

Keep email confirmation enabled.

## 5. Delivery behavior

- Signup/verification and password recovery use the existing EmailJS templates.
- Email change supports Supabase's one-token and two-token secure email change modes.
- Notification-only events (for example password-changed notifications) are acknowledged but not emailed until dedicated templates are configured. Reauthentication OTP emails also need a dedicated code-based template; the current account/profile pages do not invoke that flow.
- EmailJS limits sending to one request per second; two-address secure email changes are sent sequentially with a delay.
- A successful hook response is returned only after EmailJS accepts the message. A provider failure returns an error so Auth does not falsely report that an email was sent.
