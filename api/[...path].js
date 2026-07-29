// Vercel maps every /api/* request to this serverless function.
// The application logic remains in server.js so local development and deployment
// use the same login API.
module.exports = require('../server');
