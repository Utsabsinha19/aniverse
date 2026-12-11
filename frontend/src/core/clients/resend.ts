const RESEND_API_URL = "https://api.resend.com/emails";

export interface SendEmailParams {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export interface SendEmailResult {
  sent: boolean;
  id?: string;
  error?: string;
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

/**
 * Sends a transactional email using Resend's REST API.
 * Gracefully returns `{ sent: false }` if RESEND_API_KEY is not configured.
 */
export async function sendEmail(params: SendEmailParams): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, error: "RESEND_API_KEY is not configured" };
  }

  const from = process.env.RESEND_FROM_EMAIL || "AniVerse <onboarding@resend.dev>";

  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(params.to) ? params.to : [params.to],
        subject: params.subject,
        html: params.html,
        ...(params.text ? { text: params.text } : {}),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        sent: false,
        error: data?.message || `Resend API error (${res.status})`,
      };
    }

    return { sent: true, id: data?.id };
  } catch (err: any) {
    return { sent: false, error: err?.message || "Failed to reach Resend API" };
  }
}

export async function sendWelcomeEmail(to: string, displayName: string): Promise<SendEmailResult> {
  return sendEmail({
    to,
    subject: "Welcome to AniVerse — Your AI Anime Companion",
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#07070D;color:#F4F4F8;border-radius:16px;">
        <h1 style="color:#FF2A85;margin-bottom:8px;">Welcome to AniVerse, ${displayName}!</h1>
        <p style="color:#B4B4C7;line-height:1.6;">
          Your workspace is active. Explore AI-powered recommendations, sync your watchlist, and track live airing schedules.
        </p>
      </div>
    `,
  });
}

export async function sendEpisodeAlertEmail(params: {
  to: string;
  animeTitle: string;
  episodeNumber: number;
  animeUrl: string;
}): Promise<SendEmailResult> {
  return sendEmail({
    to: params.to,
    subject: `New Episode: ${params.animeTitle} — Ep ${params.episodeNumber}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#07070D;color:#F4F4F8;border-radius:16px;">
        <p style="color:#3FE0D0;font-size:12px;text-transform:uppercase;letter-spacing:2px;">Episode Alert</p>
        <h2 style="margin:8px 0;">${params.animeTitle} — Episode ${params.episodeNumber}</h2>
        <p style="color:#B4B4C7;line-height:1.6;">
          A tracked series in your AniVerse library has a new episode available.
        </p>
        <a href="${params.animeUrl}" style="display:inline-block;margin-top:16px;padding:10px 20px;background:#FF2A85;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">
          View on AniVerse
        </a>
      </div>
    `,
  });
}
