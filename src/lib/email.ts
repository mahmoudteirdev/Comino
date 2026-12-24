import 'server-only';

import { after } from 'next/server';

/* Transactional email sender backed by Resend's REST API.
   Never fails user mutations if Resend is unreachable or running inside tests;
   skips real network calls under Vitest or synthetic test domains. */

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text: string;
}

function appBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/+$/, '');
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'https://social-travel-alpha.vercel.app';
}

function shouldSkipSend(to: string): boolean {
  if (process.env.VITEST || process.env.NODE_ENV === 'test') return true;
  if (!process.env.RESEND_API_KEY) return true;
  if (/@(example\.com|test\.local|e2e\.test)$/i.test(to)) return true;
  return false;
}

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function wrapLayout(title: string, bodyHtml: string, ctaLabel?: string, ctaHref?: string): string {
  const button =
    ctaLabel && ctaHref
      ? `<p style="margin:24px 0 0"><a href="${escapeHtml(ctaHref)}" style="display:inline-block;background:#C86646;color:#FFFFFF;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px;font-size:15px">${escapeHtml(ctaLabel)}</a></p>`
      : '';
  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#F5EAD8;font-family:Figtree,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#201E1D">
    <div style="max-width:540px;margin:0 auto;background:#FFFFFF;border-radius:20px;padding:32px;border:1px solid #E5D7C3">
      <div style="font-weight:800;font-size:18px;color:#C86646;margin-bottom:14px">Camino</div>
      <h1 style="margin:0 0 12px;font-size:22px;line-height:1.25;color:#201E1D">${escapeHtml(title)}</h1>
      <div style="font-size:15px;line-height:1.6;color:#47423E">${bodyHtml}</div>
      ${button}
      <hr style="border:none;border-top:1px solid #EFE4D4;margin:28px 0 14px" />
      <p style="margin:0;font-size:12px;color:#7B736C">Travel together. Leave it better. · <a href="${escapeHtml(appBaseUrl())}" style="color:#7B736C">camino</a></p>
    </div>
  </body>
</html>`;
}

/** Send once the response is out, keeping the server alive until it finishes. */
export function sendAfterResponse(send: () => Promise<boolean>): void {
  // Unit tests call actions outside a request, where after() throws.
  if (process.env.VITEST) return;
  after(send);
}

export async function sendTransactionalEmail(payload: EmailPayload): Promise<boolean> {
  if (shouldSkipSend(payload.to)) return false;

  const from = process.env.RESEND_FROM_EMAIL || 'Camino <onboarding@resend.dev>';
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.warn(`[email] Resend returned ${res.status}: ${errText.slice(0, 200)}`);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('[email] Resend request failed:', err);
    return false;
  }
}

export async function sendPasswordResetEmail(to: string, name: string, rawToken: string) {
  const resetUrl = `${appBaseUrl()}/login?resetToken=${encodeURIComponent(rawToken)}`;
  return sendTransactionalEmail({
    to,
    subject: 'Reset your Camino password',
    html: wrapLayout(
      'Reset your password',
      `<p>Hi ${escapeHtml(name)},</p><p>We received a request to reset your Camino password. This link expires in 60 minutes.</p><p>If you didn’t request this, you can safely ignore this email.</p>`,
      'Choose a new password',
      resetUrl
    ),
    text: `Hi ${name},\n\nReset your Camino password (valid for 60 minutes):\n${resetUrl}\n\nIf you didn't request this, ignore this email.`,
  });
}

export async function sendWelcomeEmail(to: string, name: string, referralCode?: string | null) {
  const refNote = referralCode
    ? `<p>Invite friends with your personal referral code <strong>${escapeHtml(referralCode)}</strong> and track referrals from your profile.</p>`
    : '';
  return sendTransactionalEmail({
    to,
    subject: 'Welcome to Camino — your volunteer travel community',
    html: wrapLayout(
      `Welcome aboard, ${name}`,
      `<p>Your Camino account is ready. Explore verified volunteer & adventure groups, vote on trip routes, and connect directly with local partner organizers.</p>${refNote}`,
      'Explore open trips',
      `${appBaseUrl()}/discover`
    ),
    text: `Welcome to Camino, ${name}!\nExplore open trips: ${appBaseUrl()}/discover`,
  });
}

export async function sendRequestResolvedEmail(opts: {
  to: string;
  name: string;
  tripId: string;
  tripName: string;
  organizerName: string;
  approved: boolean;
}) {
  const url = `${appBaseUrl()}/trips/${encodeURIComponent(opts.tripId)}/request`;
  if (opts.approved) {
    return sendTransactionalEmail({
      to: opts.to,
      subject: `Approved: You’re in for ${opts.tripName}`,
      html: wrapLayout(
        `You’re approved for ${opts.tripName}`,
        `<p>Hi ${escapeHtml(opts.name)},</p><p>${escapeHtml(opts.organizerName)} approved your request to join <strong>${escapeHtml(opts.tripName)}</strong>. Complete your deposit to lock your spot and join the group chat.</p>`,
        'Secure your spot',
        url
      ),
      text: `Hi ${opts.name}, ${opts.organizerName} approved your request for ${opts.tripName}. Secure your spot: ${url}`,
    });
  }

  return sendTransactionalEmail({
    to: opts.to,
    subject: `Update on your ${opts.tripName} application`,
    html: wrapLayout(
      `Application update for ${opts.tripName}`,
      `<p>Hi ${escapeHtml(opts.name)},</p><p>${escapeHtml(opts.organizerName)} couldn’t offer you a spot on <strong>${escapeHtml(opts.tripName)}</strong> this round. Browse other verified upcoming groups in Discover.</p>`,
      'Browse other trips',
      `${appBaseUrl()}/discover`
    ),
    text: `Hi ${opts.name}, ${opts.organizerName} could not offer a place on ${opts.tripName} this time. Discover other trips: ${appBaseUrl()}/discover`,
  });
}

export async function sendBookingReceiptEmail(opts: {
  to: string;
  name: string;
  tripId: string;
  tripName: string;
  paymentRef: string;
  paidLabel: string;
  kind: 'deposit' | 'balance' | 'refund';
}) {
  const walletUrl = `${appBaseUrl()}/wallet`;
  const heading =
    opts.kind === 'deposit'
      ? `Spot secured: ${opts.tripName}`
      : opts.kind === 'balance'
        ? `Paid in full: ${opts.tripName}`
        : `Booking cancelled & refund queued: ${opts.tripName}`;
  const detail =
    opts.kind === 'refund'
      ? `Your booking for <strong>${escapeHtml(opts.tripName)}</strong> (Ref: ${escapeHtml(opts.paymentRef)}) has been cancelled with ${escapeHtml(opts.paidLabel)} queued for refund.`
      : `Payment recorded for <strong>${escapeHtml(opts.tripName)}</strong> (Ref: <strong>${escapeHtml(opts.paymentRef)}</strong>) · Amount: <strong>${escapeHtml(opts.paidLabel)}</strong>.`;

  return sendTransactionalEmail({
    to: opts.to,
    subject: heading,
    html: wrapLayout(heading, `<p>Hi ${escapeHtml(opts.name)},</p><p>${detail}</p>`, 'View receipt in wallet', walletUrl),
    text: `${heading}\nRef: ${opts.paymentRef} · ${opts.paidLabel}\nWallet: ${walletUrl}`,
  });
}
