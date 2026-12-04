"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Navigation, MapPin } from "lucide-react";
import { openNavigation } from "@/lib/navigationUtils";
import {
  getNavProviderPreference,
  setNavProviderPreference,
  type NavProviderPreference,
} from "@/lib/clientPreferences";
import { Sheet } from "@/components/ui/Sheet";

interface NavigationChooserProps {
  address: string;
  coordinates?: [number, number] | null;
  className?: string;
  label?: string;
  onClick?: (e: React.MouseEvent) => void;
}

export default function NavigationChooser({
  address,
  coordinates,
  className = "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 text-sm font-bold text-primary-ink active:scale-[0.98]",
  label = "Navegar",
  onClick,
}: NavigationChooserProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [preferredProvider, setPreferredProvider] = useState<NavProviderPreference | null>(null);

  useEffect(() => {
    setPreferredProvider(getNavProviderPreference());
  }, []);

  const handleOpen = useCallback(
    (e: React.MouseEvent, provider: NavProviderPreference) => {
      e.stopPropagation();
      e.preventDefault();
      setNavProviderPreference(provider);
      setPreferredProvider(provider);
      openNavigation(provider, address, coordinates);
      setShowPicker(false);
    },
    [address, coordinates]
  );

  const handlePrimaryClick = (e: React.MouseEvent) => {
    onClick?.(e);
    e.stopPropagation();
    if (preferredProvider) {
      openNavigation(preferredProvider, address, coordinates);
      return;
    }
    setShowPicker(true);
  };

  const providerLabel =
    preferredProvider === "waze"
      ? "Waze"
      : preferredProvider === "google"
        ? "Google Maps"
        : null;

  return (
    <>
      <button
        type="button"
        onClick={handlePrimaryClick}
        onContextMenu={(e) => {
          e.preventDefault();
          setShowPicker(true);
        }}
        className={className}
      >
        <Navigation className="h-4 w-4 text-primary-ink" aria-hidden />
        <span>{providerLabel ? `${label} · ${providerLabel}` : label}</span>
      </button>

      <Sheet
        open={showPicker}
        onClose={() => setShowPicker(false)}
        title="Escolher navegação"
        description="Abre a morada na app que preferir."
        side="bottom"
      >
        <div className="flex flex-col gap-2 px-4 pb-4" onClick={(e) => e.stopPropagation()}>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={(e) => handleOpen(e, "google")}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-ink text-xs font-black uppercase tracking-wider text-ink-foreground active:scale-[0.98] hover:bg-ink"
            >
              <MapPin className="h-4 w-4 text-neon" aria-hidden />
              Google Maps
            </button>
            <button
              type="button"
              onClick={(e) => handleOpen(e, "waze")}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-border-strong bg-info-solid text-xs font-black uppercase tracking-wider text-ink-foreground active:scale-[0.98] hover:bg-info-solid"
            >
              <Navigation className="h-4 w-4" aria-hidden />
              Waze
            </button>
          </div>
        </div>
      </Sheet>
    </>
  );
}