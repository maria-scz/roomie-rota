import { createApp } from './app.js';
import { openDb } from './db.js';
import { seedIfEmpty } from './seed.js';

const PORT = process.env.PORT || 3002;
const db = openDb('rota.db');

seedIfEmpty(db);

createApp(db).listen(PORT, () => {
  console.log(`Roomie Rota API on http://localhost:${PORT}`);
});