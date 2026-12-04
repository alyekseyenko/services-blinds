import "server-only";

import { readJsonFile, writeJsonFileAtomic } from "@/lib/server/atomicJsonFile";
import { withProcessMutex } from "@/lib/server/fileMutex";
import { resolveAppDataFile } from "@/lib/server/scratchPath";

const LEDGER_FILE = "visit-photo-ledger.json";
const LEDGER_MUTEX_KEY = "visit-photo-ledger";

export type VisitPhotoLedgerEntry = {
  fileId?: string;
  attachmentId?: string;
  updatedAt: string;
};

type LedgerStore = Record<string, VisitPhotoLedgerEntry>;

function ledgerPath(): string {
  return resolveAppDataFile(LEDGER_FILE);
}

function readLedgerStore(): LedgerStore {
  return readJsonFile<LedgerStore>(ledgerPath(), {});
}

export async function getVisitPhotoLedgerEntry(
  clientRequestId: string
): Promise<VisitPhotoLedgerEntry | null> {
  return withProcessMutex(LEDGER_MUTEX_KEY, async () => {
    const store = readLedgerStore();
    return store[clientRequestId] ?? null;
  });
}

export async function setVisitPhotoLedgerEntry(
  clientRequestId: string,
  patch: Partial<VisitPhotoLedgerEntry>
): Promise<VisitPhotoLedgerEntry> {
  return withProcessMutex(LEDGER_MUTEX_KEY, async () => {
    const store = readLedgerStore();
    const prev = store[clientRequestId];
    const next: VisitPhotoLedgerEntry = {
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    store[clientRequestId] = next;
    writeJsonFileAtomic(ledgerPath(), store);
    return next;
  });
}