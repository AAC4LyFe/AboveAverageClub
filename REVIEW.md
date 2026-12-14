# Above Average Club | Assessment and personalized daily rhythm pilot
Based on the AAC v1.2.1 review build from the original archive at 52d7d4fcfbeda45473a7d622c4d88179e1aff4cc. No production deployment. This is a full snapshot. Compare with your latest branch before merging.

## Integration
Use a preview branch. The assessment changes are in assessment.html, access.js, aac-style.css and audio/q01.mp3 through q20.mp3. Include the whole audio folder. This snapshot depends on the earlier v1.2.1 scoring and results changes. If using the original v1.2 repository, review the full diff including harmony.js and api/assessment.js. Preserve your deployment settings. Test with isolated mail and data services.

The questions and choices are preserved. Review the updated action copy and report link. Skip is unscored. An incomplete profile cannot request a scored report. Full scoring, sharing and the seven-day plan follow confirmation of 20 valid answers. The support prompt checks available triggering responses and complete relevant dimensions. Review does not persist answers across a refresh.

## Maintain
Run node tests/check.cjs and node tests/access.cjs from this folder. The latter simulates interface controls. Rebuild English synthetic narration with python scripts/audio.py using Node and FFmpeg with Flite. Update facet help examples when wording changes. Build the self-contained preview using python scripts/preview.py. It writes the HTML one directory above this project. Keep the standalone file outside the deployment.
## Before release
On iPhone Safari and desktop Chrome check tap targets, audio start/stop, keyboard navigation, screen-reader announcements, zoom, and help expansion. Try skipping Q1 and answering B on the others. Expect four completed dimensions and no overall score. Return to review, set Q1 to B and confirm 75. Check editing, canceling and the last question. Verify private test email, storage and consent with synthetic accounts. No device accessibility certification, user-study evidence or live service verification is implied.


## Daily rhythm pilot
Deploy week.html, week.js and course.js together with the assessment, shared scoring and email changes. A complete assessment supplies seven assignment IDs in the link fragment. Treat the link as private because it can reveal priorities. A new visitor without a plan needs the assessment. A returning visitor can resume a locally saved week. Confirm before replacing a saved week. Prior drafts are not imported. Time labels do not send messages. Test date changes, saved progress, export, deletion and email links in staging.
 
Every dimension has one day. A gap of at least 0.50 between the two lowest dimension averages assigns both extra days to the lowest. Otherwise the lowest two each get one extra day. Ties use lowest item then fixed order. Equal scores give a rotation with no established deficit. Review tie bias and this provisional cutoff before treating these allocations as evidence-based. Each assignment uses a different item. Check effort and reported tradeoffs separately from outcomes. No causal inference from participation alone.

Run node tests/week.cjs as well as the assessment checks. The standalone HTML contains both sample profiles and the assessment. Saving, email and date locks are disabled there. Test on physical devices before release.
