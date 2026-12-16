import { createApp } from './app.js';
import { openDb } from './db.js';
import { seedIfEmpty } from './seed.js';

/**
 * Entry point.
 *
 * Opens the real database file, seeds it if empty, and starts listening.
 * The port comes from the environment because Render assigns its own; 3002 is
 * only the local default, chosen so it does not collide with Athens Garden.
 */

const PORT = process.env.PORT || 3002;
const db = openDb('rota.db');

seedIfEmpty(db);

createApp(db).listen(PORT, () => {
  console.log(`Roomie Rota API on http://localhost:${PORT}`);
});