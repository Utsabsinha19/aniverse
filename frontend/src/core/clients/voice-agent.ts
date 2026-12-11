/**
 * Voice Agent Client — "Ani Voice"
 *
 * Browser-side interface for the Web Speech API SpeechRecognition engine.
 * Handles mic permission, transcription lifecycle, and relay to the
 * /api/ai/voice endpoint for AI processing.
 *
 * NOTE: SpeechRecognition is only available in Chromium-based browsers.
 * All functions check availability before use and return graceful errors.
 */

export interface VoiceAgentResult {
  message: string;
  reasons: Array<{ mal_id: number; reason: string }>;
  source: "voice";
}

export interface VoiceAgentError {
  error: string;
  code: "UNSUPPORTED" | "PERMISSION_DENIED" | "NO_SPEECH" | "NETWORK" | "SERVER_ERROR";
}

// ── Browser API shim ──────────────────────────────────────────────────────────

interface ISpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => ISpeechRecognition;
    webkitSpeechRecognition?: new () => ISpeechRecognition;
  }
}

function getSpeechRecognition(): (new () => ISpeechRecognition) | null {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}


/** Returns true when SpeechRecognition is available in the current browser. */
export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognition() !== null;
}

// ── Microphone permission ─────────────────────────────────────────────────────

/**
 * Requests microphone permission using the Permissions API.
 * Returns the current permission state or 'unsupported' when unavailable.
 */
export async function getMicPermissionState(): Promise<
  "granted" | "prompt" | "denied" | "unsupported"
> {
  if (typeof navigator === "undefined" || !navigator.permissions) {
    return "unsupported";
  }
  try {
    const result = await navigator.permissions.query({ name: "microphone" as PermissionName });
    return result.state;
  } catch {
    return "unsupported";
  }
}

// ── Core voice-to-text ────────────────────────────────────────────────────────

let activeRecognition: ISpeechRecognition | null = null;

/**
 * Starts microphone listening and resolves with the final transcript.
 * Rejects with a VoiceAgentError on failure or permission denial.
 */
export function startVoiceListening(): Promise<string> {
  const SpeechRecognitionCtor = getSpeechRecognition();

  if (!SpeechRecognitionCtor) {
    return Promise.reject<string>({
      error: "Speech recognition is not supported in this browser. Please use Chrome.",
      code: "UNSUPPORTED",
    } satisfies VoiceAgentError);
  }

  return new Promise<string>((resolve, reject) => {
    const recognition = new SpeechRecognitionCtor();
    activeRecognition = recognition;

    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? "";
      if (transcript.length > 0) {
        resolve(transcript);
      } else {
        reject({ error: "No speech detected.", code: "NO_SPEECH" } satisfies VoiceAgentError);
      }
    };

    recognition.onerror = (event: any) => {
      const code: VoiceAgentError["code"] =

        event.error === "not-allowed"    ? "PERMISSION_DENIED" :
        event.error === "no-speech"      ? "NO_SPEECH" :
        event.error === "network"        ? "NETWORK" :
                                           "SERVER_ERROR";

      reject({
        error: `Microphone error: ${event.error}`,
        code,
      } satisfies VoiceAgentError);
    };

    recognition.onend = () => {
      activeRecognition = null;
    };

    try {
      recognition.start();
    } catch {
      activeRecognition = null;
      reject({ error: "Failed to start recognition.", code: "SERVER_ERROR" } satisfies VoiceAgentError);
    }
  });
}

/** Stops the current recognition session immediately (if one is active). */
export function stopVoiceListening(): void {
  if (activeRecognition) {
    try {
      activeRecognition.stop();
    } catch {
      // Already stopped
    }
    activeRecognition = null;
  }
}

// ── AI relay ──────────────────────────────────────────────────────────────────

/**
 * Sends a transcript to the /api/ai/voice endpoint and returns the
 * structured AI response (same schema as /api/ai/ask).
 */
export async function submitVoiceQuery(
  transcript: string
): Promise<VoiceAgentResult> {
  const res = await fetch("/api/ai/voice", {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ transcript }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as { error?: string };
    throw {
      error: body.error ?? "Voice query failed",
      code: "SERVER_ERROR",
    } satisfies VoiceAgentError;
  }

  return res.json() as Promise<VoiceAgentResult>;
}

/**
 * All-in-one convenience function:
 * 1. Listens for speech
 * 2. Sends transcript to AI
 * 3. Returns the AI result
 *
 * Use `onTranscript` callback to show the transcript to the user while
 * the AI is processing.
 */
export async function listenAndAsk(
  onTranscript?: (text: string) => void
): Promise<VoiceAgentResult> {
  const transcript = await startVoiceListening();
  onTranscript?.(transcript);
  return submitVoiceQuery(transcript);
}
