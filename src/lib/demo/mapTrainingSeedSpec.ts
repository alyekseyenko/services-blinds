import type { AdminCommercialServiceType } from "@/lib/schemas/adminCommercialService";

/** Stable marker in opportunity titles — used for idempotent CRM seeding. */
export const MAP_TRAINING_SEED_MARKER = "map-form";

export type MapTrainingSeedEntry = {
  id: string;
  city: string;
  postcode: string;
  street: string;
  lat: number;
  lng: number;
  serviceType: AdminCommercialServiceType;
};

/** Fictional map pins for demos. Not real localities, streets, or postcodes. */
export const MAP_TRAINING_SEED_ENTRIES: MapTrainingSeedEntry[] = [
  {
    id: "vila-1",
    city: "Vila Demo",
    postcode: "1000-101",
    street: "Rua do Exemplo, 1",
    lat: 39.51,
    lng: -8.01,
    serviceType: "REPARACAO",
  },
  {
    id: "vila-2",
    city: "Vila Demo",
    postcode: "1000-102",
    street: "Rua do Exemplo, 2",
    lat: 39.52,
    lng: -8.02,
    serviceType: "MANUTENCAO",
  },
  {
    id: "vila-3",
    city: "Vila Demo",
    postcode: "1000-103",
    street: "Rua do Exemplo, 3",
    lat: 39.53,
    lng: -8.03,
    serviceType: "INSTALACAO",
  },
  {
    id: "vila-4",
    city: "Vila Demo",
    postcode: "1000-104",
    street: "Rua do Exemplo, 4",
    lat: 39.54,
    lng: -8.04,
    serviceType: "REMEDICAO",
  },
  {
    id: "ribeira-1",
    city: "Ribeira Exemplo",
    postcode: "1000-105",
    street: "Rua do Exemplo, 5",
    lat: 39.55,
    lng: -8.05,
    serviceType: "TIRAR_MEDIDAS",
  },
  {
    id: "ribeira-2",
    city: "Ribeira Exemplo",
    postcode: "1000-106",
    street: "Rua do Exemplo, 6",
    lat: 39.56,
    lng: -8.06,
    serviceType: "REPARACAO",
  },
  {
    id: "ribeira-3",
    city: "Ribeira Exemplo",
    postcode: "1000-107",
    street: "Rua do Exemplo, 7",
    lat: 39.57,
    lng: -8.07,
    serviceType: "MANUTENCAO",
  },
  {
    id: "monte-1",
    city: "Monte Falso",
    postcode: "1000-108",
    street: "Rua do Exemplo, 8",
    lat: 39.58,
    lng: -8.08,
    serviceType: "INSTALACAO",
  },
  {
    id: "monte-2",
    city: "Monte Falso",
    postcode: "1000-109",
    street: "Rua do Exemplo, 9",
    lat: 39.59,
    lng: -8.09,
    serviceType: "REMEDICAO",
  },
  {
    id: "monte-3",
    city: "Monte Falso",
    postcode: "1000-110",
    street: "Rua do Exemplo, 10",
    lat: 39.6,
    lng: -8.1,
    serviceType: "TIRAR_MEDIDAS",
  },
  {
    id: "cidade-1",
    city: "Cidade Demo",
    postcode: "1000-111",
    street: "Rua do Exemplo, 11",
    lat: 39.61,
    lng: -8.11,
    serviceType: "REPARACAO",
  },
  {
    id: "cidade-2",
    city: "Cidade Demo",
    postcode: "1000-112",
    street: "Rua do Exemplo, 12",
    lat: 39.62,
    lng: -8.12,
    serviceType: "MANUTENCAO",
  },
  {
    id: "cidade-3",
    city: "Cidade Demo",
    postcode: "1000-113",
    street: "Rua do Exemplo, 13",
    lat: 39.63,
    lng: -8.13,
    serviceType: "INSTALACAO",
  },
  {
    id: "cidade-4",
    city: "Cidade Demo",
    postcode: "1000-114",
    street: "Rua do Exemplo, 14",
    lat: 39.64,
    lng: -8.14,
    serviceType: "REMEDICAO",
  },
  {
    id: "serra-1",
    city: "Serra Teste",
    postcode: "1000-115",
    street: "Rua do Exemplo, 15",
    lat: 39.65,
    lng: -8.15,
    serviceType: "TIRAR_MEDIDAS",
  },
  {
    id: "serra-2",
    city: "Serra Teste",
    postcode: "1000-116",
    street: "Rua do Exemplo, 16",
    lat: 39.66,
    lng: -8.16,
    serviceType: "REPARACAO",
  },
  {
    id: "porto-1",
    city: "Porto Ficticio",
    postcode: "1000-117",
    street: "Rua do Exemplo, 17",
    lat: 39.67,
    lng: -8.17,
    serviceType: "MANUTENCAO",
  },
  {
    id: "porto-2",
    city: "Porto Ficticio",
    postcode: "1000-118",
    street: "Rua do Exemplo, 18",
    lat: 39.68,
    lng: -8.18,
    serviceType: "INSTALACAO",
  },
  {
    id: "porto-3",
    city: "Porto Ficticio",
    postcode: "1000-119",
    street: "Rua do Exemplo, 19",
    lat: 39.69,
    lng: -8.19,
    serviceType: "REMEDICAO",
  },
  {
    id: "porto-4",
    city: "Porto Ficticio",
    postcode: "1000-120",
    street: "Rua do Exemplo, 20",
    lat: 39.7,
    lng: -8.2,
    serviceType: "TIRAR_MEDIDAS",
  },
];

export function mapTrainingSeedTitleToken(entryId: string): string {
  return `[${MAP_TRAINING_SEED_MARKER}-${entryId}]`;
}

export function opportunityTitleHasMapTrainingSeed(title: string | null | undefined): boolean {
  if (!title) return false;
  return title.includes(`[${MAP_TRAINING_SEED_MARKER}-`);
}
