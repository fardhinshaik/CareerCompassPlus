import { fetchLinkedIn } from './providers/serpLinkedIn.js';
import { fetchInternshala } from './providers/internshala.js';
import { fetchNaukri } from './providers/naukri.js';
import { fetchIndeed } from './providers/indeed.js';
import { normalizeJob } from './normalize.js';
import { Job } from '../models/Job.js';

export async function aggregateJobs({ query = 'software intern', location = 'India', pages = 1 }) {
  const tasks = [];
  for (let p = 1; p <= pages; p++) {
    tasks.push(
      fetchLinkedIn({ query, location, page: p }),
      fetchInternshala({ query, location, page: p }),
      fetchNaukri({ query, location, page: p }),
      fetchIndeed({ query, location, page: p })
    );
  }
  const results = await Promise.allSettled(tasks);
  const raw = results
    .filter((r) => r.status === 'fulfilled')
    .flatMap((r) => r.value)
    .filter((j) => j.title && j.company && j.url);
  const normalized = raw.map(normalizeJob);

  const bulk = normalized.map((doc) => ({
    updateOne: {
      filter: { normalizedHash: doc.normalizedHash },
      update: { $set: doc },
      upsert: true,
    },
  }));
  if (bulk.length) await Job.bulkWrite(bulk, { ordered: false });
  return normalized.length;
}

