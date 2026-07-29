# Bean & Brew Café

## Run locally

1. Install [Node.js](https://nodejs.org/) 18 or newer.
2. In this folder, run `npm start`.
3. Open `http://localhost:3000` in your browser.

The backend provides registration, login, profile lookup, and logout. User records are written to `data/users.json` when someone registers. Passwords are salted and hashed with Node's built-in `scrypt`; login sessions are held in HTTP-only cookies.

This is suitable for a local demo. Before deploying publicly, replace the JSON file and in-memory sessions with a database and persistent session store, use HTTPS, and add rate limiting and CSRF protection.
