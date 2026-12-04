/** Keys for user-facing opt-in / consent choices persisted across sessions. */
export const CLIENT_PREF_KEYS = {
  PUSH_OPT_IN: "push_opt_in",
  LOCATION_SHARING: "location_sharing_consent",
  /** Ditada por microfone — áudio processado no servidor (fornecedor configurado). */
  VOICE_DICTATION: "voice_dictation_consent",
  PWA_INSTALL_STATUS: "pwa_install_status",
  PWA_INSTALL_DISMISSED_AT: "pwa_install_dismissed_at",
  COLOR_THEME: "app_color_theme",
  /** Alto contraste para uso ao sol (técnico). Valores: "high" | ausente. */
  FIELD_CONTRAST: "field_contrast",
  /** Som de avisos e cliques importantes. Valores: "on" | "off". */
  FEEDBACK_SOUND: "feedback_sound_enabled",
  /** Vibração tátil. Valores: "on" | "off". */
  FEEDBACK_VIBRATION: "feedback_vibration_enabled",
  /** App de navegação preferida no campo. Valores: "google" | "waze". */
  NAV_PROVIDER: "nav_provider",
  /** Id da entrada de changelog mais recente já vista (`YYYY-MM-DD-slug`). */
  CHANGELOG_LAST_SEEN_ID: "changelog_last_seen_id",
  /** Histórico admin: cartões por linha (1–4). */
  ADMIN_HISTORY_CARD_DENSITY: "admin_history_card_density",
} as const;

export type NavProviderPreference = "google" | "waze";

const PRESERVED_ON_LOGOUT: string[] = [
  CLIENT_PREF_KEYS.PUSH_OPT_IN,
  CLIENT_PREF_KEYS.LOCATION_SHARING,
  CLIENT_PREF_KEYS.VOICE_DICTATION,
  CLIENT_PREF_KEYS.PWA_INSTALL_STATUS,
  CLIENT_PREF_KEYS.PWA_INSTALL_DISMISSED_AT,
  CLIENT_PREF_KEYS.COLOR_THEME,
  CLIENT_PREF_KEYS.FIELD_CONTRAST,
  CLIENT_PREF_KEYS.FEEDBACK_SOUND,
  CLIENT_PREF_KEYS.FEEDBACK_VIBRATION,
  CLIENT_PREF_KEYS.NAV_PROVIDER,
  CLIENT_PREF_KEYS.CHANGELOG_LAST_SEEN_ID,
  CLIENT_PREF_KEYS.ADMIN_HISTORY_CARD_DENSITY,
];

/** How long "Not now" suppresses the PWA install banner before it may reappear. */
export const PWA_INSTALL_DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

export function isPwaInstalled(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function migrateLegacyPwaDismissal(): void {
  const legacyDismissed = localStorage.getItem("pwa_install_dismissed");
  if (legacyDismissed !== "true") return;

  localStorage.setItem(CLIENT_PREF_KEYS.PWA_INSTALL_STATUS, "dismissed");
  if (!localStorage.getItem(CLIENT_PREF_KEYS.PWA_INSTALL_DISMISSED_AT)) {
    localStorage.setItem(CLIENT_PREF_KEYS.PWA_INSTALL_DISMISSED_AT, String(Date.now()));
  }
  localStorage.removeItem("pwa_install_dismissed");
}

export function isPwaInstallSuppressed(): boolean {
  if (typeof window === "undefined") return true;
  if (isPwaInstalled()) return true;

  migrateLegacyPwaDismissal();

  const status = localStorage.getItem(CLIENT_PREF_KEYS.PWA_INSTALL_STATUS);
  if (status === "installed") return true;

  const dismissedAt = localStorage.getItem(CLIENT_PREF_KEYS.PWA_INSTALL_DISMISSED_AT);
  if (!dismissedAt) return false;

  const elapsed = Date.now() - Number.parseInt(dismissedAt, 10);
  return Number.isFinite(elapsed) && elapsed < PWA_INSTALL_DISMISS_COOLDOWN_MS;
}

export function markPwaInstallDismissed(): void {
  localStorage.setItem(CLIENT_PREF_KEYS.PWA_INSTALL_STATUS, "dismissed");
  localStorage.setItem(CLIENT_PREF_KEYS.PWA_INSTALL_DISMISSED_AT, String(Date.now()));
}

export function markPwaInstalled(): void {
  localStorage.setItem(CLIENT_PREF_KEYS.PWA_INSTALL_STATUS, "installed");
  localStorage.removeItem(CLIENT_PREF_KEYS.PWA_INSTALL_DISMISSED_AT);
}

export function getPushOptInChoice(): "granted" | "denied" | null {
  if (typeof window === "undefined") return null;

  const stored = localStorage.getItem(CLIENT_PREF_KEYS.PUSH_OPT_IN);
  if (stored === "granted" || stored === "denied") return stored;

  if (typeof Notification !== "undefined") {
    if (Notification.permission === "granted") return "granted";
    if (Notification.permission === "denied") return "denied";
  }

  return null;
}

export function setPushOptInChoice(value: "granted" | "denied"): void {
  localStorage.setItem(CLIENT_PREF_KEYS.PUSH_OPT_IN, value);
}

export function getNavProviderPreference(): NavProviderPreference | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(CLIENT_PREF_KEYS.NAV_PROVIDER);
  if (stored === "google" || stored === "waze") return stored;
  return null;
}

export function setNavProviderPreference(value: NavProviderPreference): void {
  localStorage.setItem(CLIENT_PREF_KEYS.NAV_PROVIDER, value);
}

/**
 * Clears session data on logout while keeping opt-in / consent preferences.
 * Only a full cache clear or reinstall resets those choices.
 */
export function clearSessionStoragePreservingPreferences(): void {
  const preserved: Record<string, string> = {};
  for (const key of PRESERVED_ON_LOGOUT) {
    const value = localStorage.getItem(key);
    if (value !== null) preserved[key] = value;
  }
  if (typeof localStorage !== "undefined") {
    const changelogRolePrefixes = [
      `${CLIENT_PREF_KEYS.CHANGELOG_LAST_SEEN_ID}:`,
      "changelog_bell_announced_id:",
    ] as const;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (changelogRolePrefixes.some((prefix) => key.startsWith(prefix))) {
        const value = localStorage.getItem(key);
        if (value !== null) preserved[key] = value;
      }
    }
  }

  localStorage.clear();
  sessionStorage.clear();

  for (const [key, value] of Object.entries(preserved)) {
    localStorage.setItem(key, value);
  }

  void import("@/lib/db").then(({ clearOfflineUserData }) => clearOfflineUserData());
}
