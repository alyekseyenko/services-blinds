import { describe, expect, it } from "vitest";
import { buildGeocodeQuery, extractPtPostcode, nominatimStreetCoords, normalizeGeocodeAddress, pickPreciseGoogleLocation, stripTrailingDoorNumber } from "@/lib/geocoder";

describe("buildGeocodeQuery", () => {
  it("acrescenta Portugal quando falta o país", () => {
    expect(buildGeocodeQuery("Rua do Exemplo 12, Cidade Demo")).toBe(
      "Rua do Exemplo 12, Cidade Demo, Portugal"
    );
  });

  it("não duplica o país", () => {
    expect(buildGeocodeQuery("Lisboa, Portugal")).toBe("Lisboa, Portugal");
  });

  it("tira o Nº da porta e deixa o ordinal do nome da rua", () => {
    expect(normalizeGeocodeAddress("RUA 1º DE EXEMPLO, Nº1, Cidade Demo")).toBe(
      "RUA 1º DE EXEMPLO, 1, Cidade Demo"
    );
    expect(extractPtPostcode("Cidade Demo, 1000-002")).toBe("1000-002");
  });

  it("ignora um ponto aproximado e fica com o da porta", () => {
    const coords = pickPreciseGoogleLocation([
      { geometry: { location_type: "APPROXIMATE", location: { lat: 39.5, lng: -9.1 } } },
      { geometry: { location_type: "ROOFTOP", location: { lat: 39.51, lng: -9.13 } } },
    ]);
    expect(coords).toEqual([39.51, -9.13]);
  });

  it("se a porta não existe, usa o centro da rua e não o da vila", () => {
    const coords = pickPreciseGoogleLocation([
      { geometry: { location_type: "APPROXIMATE", location: { lat: 39.5, lng: -9.1 } } },
      { geometry: { location_type: "GEOMETRIC_CENTER", location: { lat: 39.511, lng: -9.133 } } },
    ]);
    expect(coords).toEqual([39.511, -9.133]);
    expect(stripTrailingDoorNumber("Rua 1º de Exemplo 1, Cidade Demo, 1000-002, Portugal")).toBe(
      "Rua 1º de Exemplo, Cidade Demo, 1000-002, Portugal"
    );
  });

  it("aceita a rua quando o mapa não tem número de porta", () => {
    expect(
      nominatimStreetCoords({
        lat: "39.51",
        lon: "-8.01",
        class: "highway",
        addresstype: "residential",
        address: { road: "Rua 1º de Exemplo" },
      })
    ).toEqual([39.51, -8.01]);
  });
});
