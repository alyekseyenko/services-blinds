import fs from 'fs';
import { describe, it, expect, beforeEach } from 'vitest';
import { resolveAppDataFile } from '@/lib/server/scratchPath';
import { locationStore, TechnicianLocation } from '../locationStore';

describe('LocationStore Module', () => {
  beforeEach(async () => {
    await locationStore.clear();
  });

  it('should save and retrieve active technician location', async () => {
    const loc: TechnicianLocation = {
      technicianId: 'tech-001',
      technicianName: 'Alex Exemplo',
      lat: 39.50000,
      lng: -8.00000,
      lastUpdate: new Date().toISOString(),
      accuracy: 10
    };

    await locationStore.save(loc);
    const active = await locationStore.getActive(60 * 60 * 1000);

    expect(active.length).toBe(1);
    expect(active[0].technicianId).toBe('tech-001');
    expect(active[0].technicianName).toBe('Alex Exemplo');
    expect(active[0].lat).toBe(39.50000);
  });

  it('should filter out stale locations', async () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const staleLoc: TechnicianLocation = {
      technicianId: 'tech-stale',
      technicianName: 'Técnico Antigo',
      lat: 39.0,
      lng: -9.0,
      lastUpdate: twoHoursAgo,
    };

    await locationStore.save(staleLoc);
    const active = await locationStore.getActive(60 * 60 * 1000); // 1 hour threshold

    expect(active.length).toBe(0);
  });

  it('remove entradas antigas do ficheiro ao filtrar getActive', async () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const staleLoc: TechnicianLocation = {
      technicianId: 'tech-stale-file',
      technicianName: 'Antigo',
      lat: 39.0,
      lng: -9.0,
      lastUpdate: twoHoursAgo,
    };

    await locationStore.save(staleLoc);
    await locationStore.getActive(60 * 60 * 1000);

    const cacheFile = resolveAppDataFile('locations_cache.json');
    const persisted = JSON.parse(fs.readFileSync(cacheFile, 'utf8')) as TechnicianLocation[];
    expect(persisted.some((row) => row.technicianId === 'tech-stale-file')).toBe(false);
  });
});
