export interface GoogleTokenPayload {
  sub: string;
  email: string;
  email_verified: boolean;
  name?: string;
  picture?: string;
  aud?: string;
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/**
 * Verifies a Google OAuth2 ID token against Google's tokeninfo endpoint
 * and validates audience against GOOGLE_CLIENT_ID when configured.
 */
export async function verifyGoogleIdToken(idToken: string): Promise<GoogleTokenPayload | null> {
  if (!idToken || idToken.trim().length < 20) return null;

  try {
    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;

    const data = await res.json();
    const expectedAud = process.env.GOOGLE_CLIENT_ID;
    if (expectedAud && data.aud !== expectedAud) {
      return null;
    }

    if (!data.email || data.email_verified !== "true") {
      return null;
    }

    return {
      sub: String(data.sub),
      email: String(data.email),
      email_verified: true,
      name: data.name,
      picture: data.picture,
      aud: data.aud,
    };
  } catch {
    return null;
  }
}
