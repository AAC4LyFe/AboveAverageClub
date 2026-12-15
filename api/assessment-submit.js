// Retired pre-v1.3 route. Never forward legacy assessment payloads to an inbox or third party.
'use strict';

module.exports = function handler(_req, res) {
  res.statusCode = 410;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({
    success: false,
    message: 'This report form has been retired. Please use the current assessment.',
    assessment: '/assessment'
  }));
};
