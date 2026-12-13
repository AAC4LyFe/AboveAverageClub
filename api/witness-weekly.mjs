// Private scheduled function: runs every Monday at 6:00 AM Eastern (see "schedules" in vercel.json).
// It has no public URL. To send right away, open Vercel → this project → Schedules → weekly-witness → Run Schedule.
import { handleSchedule } from '@vercel/schedules';
import W from './_witness.js';

export const POST = handleSchedule(async (metadata) => {
  const result = await W.sendWeekly();
  console.log('weekly-witness', metadata && metadata.executionId, JSON.stringify(result));
});
