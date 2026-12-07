import { Request, Response } from 'express';
import { launchesHasId, addNewLaunch, getAllLaunches, abortLaunch, NewLaunch } from '../../models/launches.model';
import { getPagination } from '../../services/query';

export const httpGetAllLaunches = async (_req: Request, res: Response) => {
    const {skip, limit } = getPagination(_req.query)
  return res.status(200).json(await getAllLaunches(skip, limit));
}

// POST request to add a new launch
export const postLaunch = async (req: Request, res: Response) => {
  const launch: NewLaunch = req.body;
  if(!launch.mission || !launch.rocket || !launch.launchDate || !launch.target) {
    return res.status(400).json({
      error: 'Missing required launch property',
    });
  }

  if(isNaN(new Date(launch.launchDate).valueOf())) {
    return res.status(400).json({
      error: 'Invalid launch date',
    });
  }

  await addNewLaunch(launch);

  return res.status(201).json(launch);
}

// DELETE request to abort a launch
export const deleteLaunch = async (req: Request, res: Response) => {
  const flightNumber = Number(req.params.id);
  const aborted = await launchesHasId(flightNumber);
  if(!aborted) {
    return res.status(404).json({
      error: 'Launch not found'
    });
  } 
    // await saveLaunches(aborted)
   const abortedLaunch =  await abortLaunch(flightNumber);
   if(!abortedLaunch) {
      return res.status(400).json({
        error: 'Launch not aborted'
      });
    } else {
      return res.status(200).json({
        ok: 'Launch aborted'
      });
    }
}