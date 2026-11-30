"use client";

// Browser speech synthesis, used ONLY as a preview when real voices (ElevenLabs)
// are not configured. Always labelled as such in the UI.

export function speechSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function englishVoices() {
  return window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
}

export function pickVoices(): [SpeechSynthesisVoice | undefined, SpeechSynthesisVoice | undefined] {
  const voices = englishVoices();
  const gb = voices.filter((v) => v.lang === "en-GB");
  const us = voices.filter((v) => v.lang === "en-US");
  const first = gb[0] ?? voices[0];
  const second = us.find((v) => v !== first) ?? voices.find((v) => v !== first) ?? first;
  return [first, second];
}

export function speakLine(text: string, voice: SpeechSynthesisVoice | undefined, rate = 1): Promise<void> {
  return new Promise((resolve) => {
    if (!text.trim()) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? "en-GB";
    u.rate = rate;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeech() {
  if (speechSupported()) window.speechSynthesis.cancel();
}
