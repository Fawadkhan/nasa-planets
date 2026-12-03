import mongoConnect from './mongo';
import { loadPlanetsData } from '../models/planets.model';
import { initializeLaunches } from '../models/launches.model';

let ready: Promise<void> | undefined;

// Connect and seed once per process; retry on the next call if it fails.
export function ensureReady(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      await mongoConnect();
      await loadPlanetsData();
      await initializeLaunches();
    })().catch((err) => {
      ready = undefined;
      throw err;
    });
  }
  return ready;
}
