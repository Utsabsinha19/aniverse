"use client";

import React, { useState, useEffect } from "react";
import {
  isSpeechRecognitionSupported,
  startVoiceListening,
  stopVoiceListening,
  VoiceAgentError,
} from "@/core/clients/voice-agent";

interface VoiceButtonProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

export function VoiceButton({ onTranscript, disabled = false }: VoiceButtonProps) {
  const [supported, setSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setSupported(isSpeechRecognitionSupported());
  }, []);

  const handleToggleListening = async () => {
    if (disabled) return;
    setErrorMsg(null);

    if (isListening) {
      stopVoiceListening();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    try {
      const transcript = await startVoiceListening();
      setIsListening(false);
      if (transcript) {
        onTranscript(transcript);
      }
    } catch (err: any) {
      setIsListening(false);
      const voiceErr = err as VoiceAgentError;
      if (voiceErr.code === "NO_SPEECH") {
        // Ignored, user just didn't speak
      } else if (voiceErr.code === "PERMISSION_DENIED") {
        setErrorMsg("Microphone access denied. Please enable in browser settings.");
      } else {
        setErrorMsg(voiceErr.error || "Voice recognition error");
      }
    }
  };

  if (!supported) {
    return (
      <button
        type="button"
        disabled
        title="Speech recognition is only supported in Chromium browsers (Chrome, Edge, Brave)."
        className="rounded-xl border border-slate-800 bg-slate-900/50 p-2.5 text-slate-600 opacity-40 cursor-not-allowed"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth={2} />
        </svg>
      </button>
    );
  }

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleToggleListening}
        disabled={disabled}
        aria-label={isListening ? "Stop voice listening" : "Start voice listening"}
        title={isListening ? "Listening... Click to cancel" : "Ask with Voice (Ani Voice)"}
        className={`relative flex items-center justify-center rounded-xl p-2.5 transition-all duration-300 ${
          isListening
            ? "bg-pink-600 text-white shadow-lg shadow-pink-600/50 animate-pulse ring-2 ring-pink-400"
            : "border border-slate-700/80 bg-slate-800/80 text-slate-300 hover:border-pink-500/60 hover:text-pink-400 hover:bg-slate-800"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <svg
          className={`h-4 w-4 ${isListening ? "scale-110" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
          />
        </svg>
      </button>

      {errorMsg && (
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-rose-950 px-2.5 py-1 text-[11px] text-rose-300 border border-rose-800 shadow-xl z-30 animate-in fade-in">
          {errorMsg}
        </div>
      )}
    </div>
  );
}

export default VoiceButton;
