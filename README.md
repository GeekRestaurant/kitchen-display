# Kitchen Display

Kitchen Display app for the Grazia restaurant system (plain HTML/JS, no install).

## What it does
- Shows paid orders, oldest first, with order number, items, quantities and time
- Preparing, Ready and Complete buttons (only the next valid step is enabled)
- Polls the API every 3 seconds
- Shows a red warning banner when the connection fails
- Shows no prices (the kitchen endpoint does not return any)

## How to run
1. Start the mock server: `cd Documentation/mock-server` then `node mock-server.js`
2. Create `config.js` (it is gitignored) containing: `const STAFF_KEY = "kitchen-test";`
3. Open `index.html` in a browser.

## Configuration
- Base URL: one constant, `BASE_URL`, at the top of `app.js`
- Staff key: `config.js` (never committed). The real key is given at the meetup.

## Tests
Start the mock server, then run: `node --test tests/`

Tests: sort order, positive (kitchen key), wrong-role key, missing key, connection loss, no prices.

## Known issue
The mock returns 200 instead of 403 when the cashier key is used on `GET /api/v1/kitchen/orders`. Logged as BUG-009. Not worked around.
