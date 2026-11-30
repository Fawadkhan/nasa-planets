import express from 'express';

import planetsRouter from './planets/planets.router';
import launchesRouter from './launches/launches.router';
import crudRouter from './crud/crud.router';

const api = express.Router();

api.use(planetsRouter);
api.use(launchesRouter);
api.use(crudRouter);

export default api;