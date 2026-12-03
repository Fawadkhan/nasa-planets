import app from './app';

import { ensureReady } from './services/init';

const PORT = process.env.PORT || 8000;

async function startServer() {
  await ensureReady();

  app.listen(PORT, () => {
    console.log(`========================= Server listening on port: ${PORT}=========================`);
  });
}

startServer();

export default app;




