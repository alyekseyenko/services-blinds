import { type RefObject, useEffect, useState } from "react";
import { useMediaMinWidth } from "@/hooks/useMediaMinWidth";

/** Largura do contentor para tabela larga (drawer ~512px não ativa layout desktop). */
export const MEASUREMENTS_CONTAINER_WIDE_MIN_PX = 880;

/** Tabela de janelas e secções sempre abertas a partir desta largura (viewport fallback). */
export const MEASUREMENTS_WIDE_LAYOUT_MIN_PX = 1024;

export function useMeasurementsContainerWideLayout(
  containerRef: RefObject<HTMLElement | null> | undefined
): boolean {
  const [containerWide, setContainerWide] = useState(false);

  useEffect(() => {
    const el = containerRef?.current;
    if (!el) {
      setContainerWide(false);
      return;
    }
    const update = (width: number) => {
      setContainerWide(width >= MEASUREMENTS_CONTAINER_WIDE_MIN_PX);
    };
    update(el.getBoundingClientRect().width);
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) update(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef]);

  return containerWide;
}

export function useMeasurementsWideLayout(
  containerRef?: RefObject<HTMLElement | null>
): boolean {
  const viewportWide = useMediaMinWidth(MEASUREMENTS_WIDE_LAYOUT_MIN_PX);
  const containerWide = useMeasurementsContainerWideLayout(containerRef);
  if (containerRef) return containerWide;
  return viewportWide;
}

/** Secções 1–3 recolhíveis no telemóvel e tablet (técnico em edição). */
export function useMeasurementsCompactSections(editing: boolean, containerRef?: RefObject<HTMLElement | null>): boolean {
  const wide = useMeasurementsWideLayout(containerRef);
  return editing && !wide;
}

/** Ao passar para layout largo, abre as secções para não ficarem fechadas no PC. */
export function useExpandSectionsOnWideLayout(
  wide: boolean,
  setProductOpen: (open: boolean) => void,
  setSpecsOpen: (open: boolean) => void,
  setWindowsOpen: (open: boolean) => void
): void {
  useEffect(() => {
    if (!wide) return;
    setProductOpen(true);
    setSpecsOpen(true);
    setWindowsOpen(true);
  }, [wide, setProductOpen, setSpecsOpen, setWindowsOpen]);
}