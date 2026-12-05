import { describe, it, expect } from "vitest";
import {
  buildGoogleDayRouteUrl,
  buildGoogleMapsNativeUrl,
  buildNavigationUrls,
} from "../navigationUtils";

describe("navigationUtils", () => {
  it("builds coordinate-based URLs when coords exist", () => {
    const urls = buildNavigationUrls("Rua Teste", [38.72, -9.14]);
    expect(urls.googleMaps).toContain("destination=38.72,-9.14");
    expect(urls.googleMaps).toContain("travelmode=driving");
    expect(urls.waze).toContain("ll=38.72,-9.14");
    expect(urls.wazeWeb).toContain("ll=38.72,-9.14");
  });

  it("falls back to address when coords missing", () => {
    const urls = buildNavigationUrls("Rua do Exemplo, Cidade Demo", null);
    expect(urls.googleMaps).toContain("destination=Rua%20do%20Exemplo%2C%20Cidade%20Demo");
    expect(urls.googleMaps).toContain("travelmode=driving");
    expect(urls.waze).toContain("q=Rua%20do%20Exemplo%2C%20Cidade%20Demo");
    expect(urls.wazeWeb).toContain("q=Rua%20do%20Exemplo%2C%20Cidade%20Demo");
  });

  it("handles empty address gracefully", () => {
    const urls = buildNavigationUrls("", undefined);
    expect(urls.googleMaps).toContain("destination=");
    expect(urls.waze).toContain("navigate=yes");
  });

  it("builds iOS Google Maps native URL with coordinates", () => {
    const url = buildGoogleMapsNativeUrl("Rua Teste", [38.72, -9.14], "ios");
    expect(url).toBe("comgooglemaps://?daddr=38.72,-9.14&directionsmode=driving");
  });

  it("builds Android Google navigation URL with coordinates", () => {
    const url = buildGoogleMapsNativeUrl("Rua Teste", [38.72, -9.14], "android");
    expect(url).toBe("google.navigation:q=38.72,-9.14");
  });

  it("monta a rota do dia no Google Maps com origem e paragens", () => {
    const url = buildGoogleDayRouteUrl(
      [
        [38.72, -9.14],
        [38.8, -9.2],
        [39.0, -9.0],
      ],
      { lat: 38.7, lng: -9.1 }
    );
    expect(url).toContain("origin=38.7,-9.1");
    expect(url).toContain("destination=39,-9");
    expect(url).toContain("waypoints=");
    expect(decodeURIComponent(url!)).toContain("38.72,-9.14|38.8,-9.2");
  });

  it("ignores invalid 0,0 coordinates for native URLs", () => {
    const url = buildGoogleMapsNativeUrl("Morada X", [0, 0], "android");
    expect(url).toBe("geo:0,0?q=Morada%20X");
  });
});
