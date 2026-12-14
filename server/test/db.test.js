import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db.js';

// openDb(':memory:') creates the roommates, chores and assignments tables
test('creates all three database tables', () => {
    const db = openDb(':memory:');

    const tables = ['roommates', 'chores', 'assignments'];

    for (const table of tables) {
        const result = db.prepare(`
            SELECT name
            FROM sqlite_master
            WHERE type = 'table' AND name = ?
        `).get(table);

        assert.ok(result, `Table ${table} should exist`);
    }

    db.close();
});