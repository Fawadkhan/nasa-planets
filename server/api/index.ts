import type { IncomingMessage, ServerResponse } from 'http';

import app from '../src/app';
import mongoConnect from '../src/services/mongo';
import { loadPlanetsData } from '../src/models/planets.model';
import { initializeLaunches } from '../src/models/launches.model';

let ready: Promise<void> | undefined;

// Connect and seed once per warm serverless instance; retry on the next request if it fails.
function init(): Promise<void> {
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

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  // Frontend files don't need the database; only API calls do.
  if (req.url?.startsWith('/v1')) {
    try {
      await init();
    } catch (err) {
      console.error('Initialization failed:', err);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Server initialization failed' }));
      return;
    }
  }
  return app(req as any, res as any);
}
