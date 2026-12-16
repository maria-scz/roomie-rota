import Database from 'better-sqlite3';

/**
 * Opens the database and creates the schema if it is not there yet.
 *
 * Three tables: roommates with their running effort total, chores with their
 * effort cost, and assignments linking the two with a timestamp.
 *
 * The path is a parameter so tests can pass ':memory:' and get a clean
 * database each time, while the server passes a file.
 *
 * @param {string} path a file path, or ':memory:'
 * @returns {import('better-sqlite3').Database}
 */
export function openDb(path) {
    const db = new Database(path);

    // SQLite ignores FOREIGN KEY constraints unless they are turned on, per
    // connection. Nothing in the current routes can violate them — every id
    // comes from a row we just read — but they guard the day a delete route
    // exists and could orphan an assignment.
    db.pragma('foreign_keys = ON');

    db.exec(`
        CREATE TABLE IF NOT EXISTS roommates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            effort INTEGER NOT NULL DEFAULT 0
        );
    `);

    db.exec(`
        CREATE TABLE IF NOT EXISTS chores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            effort INTEGER NOT NULL
        );
    `);

    db.exec(`
        CREATE TABLE IF NOT EXISTS assignments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            chore_id INTEGER NOT NULL,
            roommate_id INTEGER NOT NULL,
            assigned_on TEXT,
            FOREIGN KEY (chore_id) REFERENCES chores(id),
            FOREIGN KEY (roommate_id) REFERENCES roommates(id)
        );
    `);

    return db;
}