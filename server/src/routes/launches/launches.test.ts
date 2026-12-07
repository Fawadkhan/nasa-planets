import request from 'supertest';

jest.mock('../../services/init', () => ({
  ensureReady: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('../../models/launches.model', () => ({
  getAllLaunches: jest.fn(),
  addNewLaunch: jest.fn(),
  launchesHasId: jest.fn(),
  abortLaunch: jest.fn(),
}));

import app from '../../app';
import {
  getAllLaunches,
  addNewLaunch,
  launchesHasId,
  abortLaunch,
} from '../../models/launches.model';

const mockedGetAllLaunches = getAllLaunches as jest.Mock;
const mockedAddNewLaunch = addNewLaunch as jest.Mock;
const mockedLaunchesHasId = launchesHasId as jest.Mock;
const mockedAbortLaunch = abortLaunch as jest.Mock;

const validLaunch = {
  mission: 'ZTM155',
  rocket: 'ZTM Experimental IS1',
  target: 'Kepler-186 f',
  launchDate: 'January 17, 2030',
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('GET /v1/launches', () => {
  test('responds with 200 and the launches', async () => {
    mockedGetAllLaunches.mockResolvedValue([{ flightNumber: 100 }]);

    const response = await request(app)
      .get('/v1/launches')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toEqual([{ flightNumber: 100 }]);
    expect(mockedGetAllLaunches).toHaveBeenCalledWith(0, 0);
  });

  test('applies pagination from the query string', async () => {
    mockedGetAllLaunches.mockResolvedValue([]);

    await request(app).get('/v1/launches?page=3&limit=10').expect(200);

    expect(mockedGetAllLaunches).toHaveBeenCalledWith(20, 10);
  });
});

describe('POST /v1/launches', () => {
  test('responds with 200 and saves the launch', async () => {
    const response = await request(app)
      .post('/v1/launches')
      .send(validLaunch)
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toMatchObject(validLaunch);
    expect(mockedAddNewLaunch).toHaveBeenCalledWith(validLaunch);
  });

  test.each(['mission', 'rocket', 'target', 'launchDate'])(
    'responds with 400 when %s is missing',
    async (field) => {
      const { [field]: _omitted, ...incomplete } = validLaunch as Record<string, string>;

      const response = await request(app)
        .post('/v1/launches')
        .send(incomplete)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toMatchObject({
        error: 'Missing required launch property',
      });
      expect(mockedAddNewLaunch).not.toHaveBeenCalled();
    },
  );
});

describe('DELETE /v1/launches/:id', () => {
  test('responds with 404 when the launch does not exist', async () => {
    mockedLaunchesHasId.mockResolvedValue(false);

    const response = await request(app).delete('/v1/launches/999').expect(404);

    expect(response.body).toEqual({ error: 'Launch not found' });
    expect(mockedAbortLaunch).not.toHaveBeenCalled();
  });

  test('responds with 400 when the launch could not be aborted', async () => {
    mockedLaunchesHasId.mockResolvedValue(true);
    mockedAbortLaunch.mockResolvedValue(false);

    const response = await request(app).delete('/v1/launches/100').expect(400);

    expect(response.body).toEqual({ error: 'Launch not aborted' });
  });

  test('responds with 200 when the launch is aborted', async () => {
    mockedLaunchesHasId.mockResolvedValue(true);
    mockedAbortLaunch.mockResolvedValue(true);

    const response = await request(app).delete('/v1/launches/100').expect(200);

    expect(response.body).toEqual({ ok: 'Launch aborted' });
    expect(mockedAbortLaunch).toHaveBeenCalledWith(100);
  });
});
