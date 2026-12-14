import Database from 'better-sqlite3';

// Opens a SQLite database file, or an in-memory one when the path is ':memory:'.
export function openDb(path) {
    const db = new Database(path);

    // TODO: create table roommates — id, name TEXT, effort INTEGER
    db.exec(`
        CREATE TABLE IF NOT EXISTS roommates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            effort INTEGER NOT NULL DEFAULT 0
        );
    `);
    // TODO: create table chores — id, name TEXT, effort INTEGER
    db.exec(`
        CREATE TABLE IF NOT EXISTS chores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            effort INTEGER NOT NULL
        );
    `);

    // TODO: create table assignments — id, chore_id INTEGER,
    //       roommate_id INTEGER, assigned_on TEXT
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