import { CLIENT_PREF_KEYS } from "@/lib/clientPreferences";

export function hasVoiceDictationConsent(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(CLIENT_PREF_KEYS.VOICE_DICTATION) === "true";
}

export function setVoiceDictationConsent(accepted: boolean): void {
  localStorage.setItem(CLIENT_PREF_KEYS.VOICE_DICTATION, accepted ? "true" : "false");
}