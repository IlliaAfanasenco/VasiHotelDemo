"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MAX_SECONDS = 60;

/**
 * Short voice notes with the browser's MediaRecorder. Browsers only expose the
 * microphone on secure origins (https or localhost), so `start` reports failure
 * instead of pretending to record.
 */
export function useVoiceRecorder(onRecorded: (blob: Blob) => void) {
  const recorder = useRef<MediaRecorder | null>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const stop = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  const start = useCallback(async (): Promise<boolean> => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const next = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      next.ondataavailable = (e) => chunks.push(e.data);
      next.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        if (chunks.length) onRecorded(new Blob(chunks, { type: next.mimeType || "audio/webm" }));
      };
      recorder.current = next;
      next.start();
      setSeconds(0);
      setRecording(true);
      return true;
    } catch {
      return false;
    }
  }, [onRecorded]);

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    const limit = setTimeout(stop, MAX_SECONDS * 1000);
    return () => {
      clearInterval(timer);
      clearTimeout(limit);
    };
  }, [recording, stop]);

  // Leaving the screen ends the recording and releases the microphone.
  useEffect(() => stop, [stop]);

  return { recording, seconds, start, stop };
}
