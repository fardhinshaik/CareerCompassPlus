import cron from 'node-cron';
import { aggregateJobs } from '../services/aggregate.js';

export function scheduleAggregation() {
  const cronExpr = process.env.AGGREGATION_CRON || '0 */6 * * *'; // every 6 hours
  cron.schedule(cronExpr, async () => {
    try {
      await aggregateJobs({ query: 'software intern', location: 'India', pages: 2 });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Aggregation failed', e.message);
    }
  });
}

