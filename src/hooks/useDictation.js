import { useCallback, useEffect, useRef, useState } from "react";

// After the visitor stops talking, end the dictation on our side: Chrome keeps a
// continuous session open for a long time otherwise.
const SILENCE_MS = 3000;

function recognitionClass() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

// Chrome on Android repeats earlier phrases in continuous mode, so there a
// session ends at the first pause instead.
function supportsContinuous() {
  return !/android/i.test(navigator.userAgent || "");
}

/**
 * Dictation with the browser's own speech recognition (Web Speech API).
 * The transcript is written live into the field after whatever was already
 * typed. `supported` is false where the browser has no recognition (Firefox),
 * and the caller then shows no microphone at all.
 * @param {Object} options
 * @param {() => string} options.getText - Current text of the field
 * @param {(text: string) => void} options.setText - Replaces the field text
 * @param {string} options.language - BCP 47 tag, e.g. "es-CL"
 */
export default function useDictation({ getText, setText, language }) {
  const Recognition = recognitionClass();
  const [listening, setListening] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);
  const silenceRef = useRef(null);

  const clearSilence = () => {
    clearTimeout(silenceRef.current);
    silenceRef.current = null;
  };

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  // Ends the session at once and ignores any result still on its way, so a
  // late phrase can't refill the field after the message was sent.
  const abort = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    recognitionRef.current = null;
    clearSilence();
    recognition.abort();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    if (!Recognition || recognitionRef.current) return;
    setError(null);

    const recognition = new Recognition();
    recognition.lang = language;
    recognition.continuous = supportsContinuous();
    recognition.interimResults = true;

    const typed = getText().trimEnd();
    const prefix = typed ? `${typed} ` : "";
    const isCurrent = () => recognitionRef.current === recognition;

    recognition.onstart = () => {
      if (isCurrent()) setListening(true);
    };
    recognition.onresult = (event) => {
      if (!isCurrent()) return;
      let transcript = "";
      for (let i = 0; i < event.results.length; i++)
        transcript += event.results[i][0].transcript;
      setText(prefix + transcript.trimStart());
      clearSilence();
      silenceRef.current = setTimeout(() => recognition.stop(), SILENCE_MS);
    };
    recognition.onerror = (event) => {
      if (!isCurrent()) return;
      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      )
        setError("denied");
      else if (event.error === "audio-capture") setError("no-mic");
      else if (event.error !== "no-speech" && event.error !== "aborted")
        setError("failed");
    };
    recognition.onend = () => {
      if (!isCurrent()) return;
      recognitionRef.current = null;
      clearSilence();
      setListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setError("failed");
    }
  }, [Recognition, language, getText, setText]);

  // Closing the widget must release the microphone.
  useEffect(() => abort, [abort]);

  const clearError = useCallback(() => setError(null), []);

  return {
    supported: !!Recognition,
    listening,
    error,
    start,
    stop,
    abort,
    clearError,
  };
}
