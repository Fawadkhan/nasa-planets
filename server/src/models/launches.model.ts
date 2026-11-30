import axios from 'axios';
import launchesDatabase, { ILaunch } from './launches.mongo';
import planets from './planets.mongo';
import { populate } from 'dotenv';



const DEFAULT_FLIGHT_NUMBER = 100;
const SPACEX_API_URL = 'https://odziem.github.io/nasa-project/spacex-launches-query.json';


export type NewLaunch = Pick<ILaunch, 'mission' | 'rocket' | 'launchDate' | 'target'>;


async function populateLaunchesData() {
 const response = await axios.get(SPACEX_API_URL);
    if (response.status !== 200) {
    console.log('Problem downloading launch data');
    throw new Error('Launch data download failed');
    }
      const launchDocs = response.data.docs;
        for (const launchDoc of launchDocs) {
       const payloads = launchDoc['payloads'];
        const customers = payloads.flatMap((payload: any) => {
        return payload['customers'];
        });

    const launch = {
      flightNumber: launchDoc['flight_number'],
      mission: launchDoc['name'],
      rocket: launchDoc['rocket']['name'],
      launchDate: launchDoc['date_local'],
      upcoming: launchDoc['upcoming'],
      success: launchDoc['success'],
      customers,
    };

    await saveLaunches(launch)
    }
}

async function initializeLaunches() {
    const firstLaunch = await findLaunch({
    flightNumber: 1,
    rocket: 'Falcon 1',
    mission: 'FalconSat',
  });

  if (firstLaunch) {
    console.log('Launch data already loaded');
    return 
  } else {
    populateLaunchesData()
  }
  }

async function findLaunch(filter: Record<string, any>) {
    return await launchesDatabase.findOne(filter);
}

async function launchesHasId(flightNumber: number) {
    return await findLaunch({ flightNumber });
}
 async function getAllLaunches(skip:number, limit: number) {
   return await launchesDatabase.find({}, {
            '_id': 0,
            '__v': 0
        }).skip(skip).limit(limit).sort({ flightNumber: 1 });
}

async function saveLaunches(launch: ILaunch) {
    await launchesDatabase.findOneAndUpdate({
        flightNumber: launch.flightNumber
    }, launch, {
        upsert: true
    });
}

async function getFlightNumber(): Promise<number> {
    const launch = await launchesDatabase.findOne({}).sort('-flightNumber');
    if(!launch) {
        return DEFAULT_FLIGHT_NUMBER;
    }
    return launch.flightNumber;
}

async function addNewLaunch (launch: NewLaunch)  {
    const planet = await planets.findOne(
        {
            keplerName: launch.target
        }
    )
    if(!planet) {
        throw new Error('No matching planet found')
    }

    const newFlightNumber = await getFlightNumber() + 1;

    const newLaunch: ILaunch = Object.assign(launch, {
        success: true,
        upcoming: true,
        customers: ['NASA'],
        flightNumber: newFlightNumber
    });

    await saveLaunches(newLaunch);
}

async function abortLaunch (flightNumber: number) {
    const abort = await launchesDatabase.updateOne({
        flightNumber
    }, {
        upcoming: false,
        success: false
    });

    return abort.modifiedCount === 1;

}

async function deleteLaunchFromDB (flightNumber: number) {
    const aborted = await launchesHasId(flightNumber);
    if (!aborted) {
        return false;
    }
    await launchesDatabase.deleteOne({
        flightNumber
    });
    return true;
}


export {
    initializeLaunches,
    addNewLaunch,
    getAllLaunches,
    saveLaunches,
    launchesHasId,
    abortLaunch,
    deleteLaunchFromDB
}
