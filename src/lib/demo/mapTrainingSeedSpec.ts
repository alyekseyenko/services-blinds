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

/** ~20 unscheduled pins between Vila Demo and Porto Ficticio (3–4 per locality). */
export const MAP_TRAINING_SEED_ENTRIES: MapTrainingSeedEntry[] = [
  {
    id: "vila-1",
    city: "Vila Demo",
    postcode: "1000-100",
    street: "Rua 5 de Outubro, 12",
    lat: 39.2418,
    lng: -9.3124,
    serviceType: "TIRAR_MEDIDAS",
  },
  {
    id: "vila-2",
    city: "Vila Demo",
    postcode: "1000-100",
    street: "Avenida Marquês de Pombal, 45",
    lat: 39.2451,
    lng: -9.3089,
    serviceType: "REPARACAO",
  },
  {
    id: "vila-3",
    city: "Vila Demo",
    postcode: "1000-100",
    street: "Rua da República, 8",
    lat: 39.2392,
    lng: -9.3167,
    serviceType: "MANUTENCAO",
  },
  {
    id: "vila-4",
    city: "Vila Demo",
    postcode: "1000-100",
    street: "Largo Mouzinho de Albuquerque, 3",
    lat: 39.2436,
    lng: -9.3201,
    serviceType: "TIRAR_MEDIDAS",
  },
  {
    id: "ribeira-1",
    city: "Ribeira Exemplo",
    postcode: "1000-100",
    street: "Rua do Castelo, 14",
    lat: 39.0912,
    lng: -9.2584,
    serviceType: "INSTALACAO",
  },
  {
    id: "ribeira-2",
    city: "Ribeira Exemplo",
    postcode: "1000-100",
    street: "Avenida 25 de Abril, 102",
    lat: 39.0887,
    lng: -9.2619,
    serviceType: "TIRAR_MEDIDAS",
  },
  {
    id: "ribeira-3",
    city: "Ribeira Exemplo",
    postcode: "1000-100",
    street: "Rua Serpa Pinto, 27",
    lat: 39.0935,
    lng: -9.2541,
    serviceType: "REPARACAO",
  },
  {
    id: "monte-1",
    city: "Monte Falso",
    postcode: "1000-100",
    street: "Rua Alexandre Herculano, 6",
    lat: 39.3558,
    lng: -9.3812,
    serviceType: "TIRAR_MEDIDAS",
  },
  {
    id: "monte-2",
    city: "Monte Falso",
    postcode: "1000-100",
    street: "Avenida do Mar, 88",
    lat: 39.3589,
    lng: -9.3764,
    serviceType: "MANUTENCAO",
  },
  {
    id: "monte-3",
    city: "Monte Falso",
    postcode: "1000-100",
    street: "Rua da Praça, 11",
    lat: 39.3531,
    lng: -9.3847,
    serviceType: "REMEDICAO",
  },
  {
    id: "cidade-1",
    city: "Cidade Demo",
    postcode: "1000-100",
    street: "Rua Heróis da Grande Guerra, 19",
    lat: 39.4028,
    lng: -9.1395,
    serviceType: "TIRAR_MEDIDAS",
  },
  {
    id: "cidade-2",
    city: "Cidade Demo",
    postcode: "1000-001",
    street: "Rua Rodrigues Lapa, 54",
    lat: 39.4056,
    lng: -9.1342,
    serviceType: "INSTALACAO",
  },
  {
    id: "cidade-3",
    city: "Cidade Demo",
    postcode: "1000-100",
    street: "Avenida 5 de Outubro, 210",
    lat: 39.3991,
    lng: -9.1418,
    serviceType: "REPARACAO",
  },
  {
    id: "cidade-4",
    city: "Cidade Demo",
    postcode: "1000-100",
    street: "Rua António Sérgio, 7",
    lat: 39.4073,
    lng: -9.1286,
    serviceType: "TIRAR_MEDIDAS",
  },
  {
    id: "serra-1",
    city: "Árvore",
    postcode: "1000-100",
    street: "Rua Direita, 42",
    lat: 39.3624,
    lng: -9.1568,
    serviceType: "TIRAR_MEDIDAS",
  },
  {
    id: "serra-2",
    city: "Árvore",
    postcode: "1000-100",
    street: "Rua da Porta da Vila, 5",
    lat: 39.3609,
    lng: -9.1594,
    serviceType: "MANUTENCAO",
  },
  {
    id: "porto-1",
    city: "Porto Ficticio",
    postcode: "1000-100",
    street: "Rua Mouzinho de Albuquerque, 16",
    lat: 39.6018,
    lng: -9.0712,
    serviceType: "TIRAR_MEDIDAS",
  },
  {
    id: "porto-2",
    city: "Porto Ficticio",
    postcode: "1000-100",
    street: "Avenida Manuel Remígio, 73",
    lat: 39.6045,
    lng: -9.0678,
    serviceType: "INSTALACAO",
  },
  {
    id: "porto-3",
    city: "Porto Ficticio",
    postcode: "1000-100",
    street: "Rua Adelaide Cabete, 9",
    lat: 39.5987,
    lng: -9.0741,
    serviceType: "REPARACAO",
  },
  {
    id: "porto-4",
    city: "Porto Ficticio",
    postcode: "1000-100",
    street: "Bairro dos Pescadores, Lote 4",
    lat: 39.6062,
    lng: -9.0635,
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
