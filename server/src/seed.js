// Render's free tier wipes the disk on every deploy, so the database comes up
// empty. Seeding on boot keeps the demo usable for anyone who opens the link.
const ROOMMATES = ['Ana', 'Beto', 'Cata'];

const CHORES = [
    { name: 'Clean the bathroom', effort: 5 },
    { name: 'Vacuum the living room', effort: 3 },
    { name: 'Mop the kitchen', effort: 3 },
    { name: 'Wash the dishes', effort: 2 },
    { name: 'Take out the trash', effort: 1 },
    { name: 'Water the plants', effort: 1 },
];

/**
 * Inserts three roommates and six chores, but only when the table is empty.
 *
 * Render's free tier wipes the disk on every deploy, so without this the demo
 * link would open an empty apartment. The emptiness check is what keeps
 * restarts from duplicating everything.
 *
 * @param {import('better-sqlite3').Database} db
 */
export function seedIfEmpty(db) {
    const { total } = db.prepare('SELECT COUNT(*) AS total FROM roommates').get();
    if (total > 0) return;

    const insertRoommate = db.prepare('INSERT INTO roommates (name, effort) VALUES (?, 0)');
    for (const name of ROOMMATES) {
        insertRoommate.run(name);
    }

    const insertChore = db.prepare('INSERT INTO chores (name, effort) VALUES (?, ?)');
    for (const chore of CHORES) {
        insertChore.run(chore.name, chore.effort);
    }
}