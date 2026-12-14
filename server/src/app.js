import express from 'express';
import cors from 'cors';
import { assignChores } from './logic/rota.js';

// Builds the Express app around an open database, so tests can pass ':memory:'
// while the real server passes a file.
export function createApp(db) {
    const app = express();
    app.use(cors());
    app.use(express.json());

    // GET /roommates — all roommates ordered by id
    app.get('/roommates', (req, res) => {
        const roommates = db.prepare(`
            SELECT * FROM roommates
            ORDER BY id
        `).all();

        res.json(roommates);
    });

    // POST /roommates — create a roommate
    app.post('/roommates', (req, res) => {
        const { name } = req.body ?? {};

        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({ error: 'Name is required' });
        }

        const result = db.prepare(`
            INSERT INTO roommates (name, effort)
            VALUES (?, 0)
        `).run(name.trim());

        const roommate = db.prepare(`
            SELECT * FROM roommates WHERE id = ?
        `).get(result.lastInsertRowid);

        res.status(201).json(roommate);
    });

    // GET /chores — all chores, heaviest first
    app.get('/chores', (req, res) => {
        const chores = db.prepare(`
            SELECT * FROM chores
            ORDER BY effort DESC, id ASC
        `).all();

        res.json(chores);
    });

    // POST /chores — create a chore
    app.post('/chores', (req, res) => {
        const { name, effort } = req.body ?? {};

        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({ error: 'Name is required' });
        }

        if (typeof effort !== 'number' || !Number.isFinite(effort) || effort <= 0) {
            return res.status(400).json({ error: 'Effort must be a positive number' });
        }

        const result = db.prepare(`
            INSERT INTO chores (name, effort)
            VALUES (?, ?)
        `).run(name.trim(), effort);

        const chore = db.prepare(`
            SELECT * FROM chores WHERE id = ?
        `).get(result.lastInsertRowid);

        res.status(201).json(chore);
    });

    // POST /assign — assign chores and save the results
    app.post('/assign', (req, res) => {
        const roommates = db.prepare(`
            SELECT * FROM roommates
        `).all();

        const chores = db.prepare(`
            SELECT * FROM chores
        `).all();

        let result;

        try {
            result = assignChores(roommates, chores);
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }

        // A full timestamp, not just the date: two rounds on the same day need
        // to be distinguishable, or GET /assignments merges them into one.
        const assignedOn = new Date().toISOString();

        const saveAssignments = db.transaction(() => {
            // update roommate efforts
            const updateRoommate = db.prepare(`
                UPDATE roommates
                SET effort = ?
                WHERE id = ?
            `);

            for (const roommate of result.totals) {
                updateRoommate.run(roommate.effort, roommate.id);
            }

            // save assignments
            const insertAssignment = db.prepare(`
                INSERT INTO assignments (chore_id, roommate_id, assigned_on)
                VALUES (?, ?, ?)
            `);

            for (const assignment of result.assignments) {
                insertAssignment.run(
                    assignment.choreId,
                    assignment.roommateId,
                    assignedOn
                );
            }
        });

        saveAssignments();

        res.json(result);
    });

    // GET /assignments — most recent round with names
    app.get('/assignments', (req, res) => {
        const assignments = db.prepare(`
            SELECT
                assignments.id,
                assignments.assigned_on,
                chores.name AS chore,
                roommates.name AS roommate
            FROM assignments
            JOIN chores ON assignments.chore_id = chores.id
            JOIN roommates ON assignments.roommate_id = roommates.id
            WHERE assignments.assigned_on = (
                SELECT MAX(assigned_on)
                FROM assignments
            )
            ORDER BY assignments.id
        `).all();

        res.json(assignments);
    });

    // POST /reset — wipe the balance and start the season over
    app.post('/reset', (req, res) => {
        const reset = db.transaction(() => {
            db.prepare('DELETE FROM assignments').run();
            db.prepare('UPDATE roommates SET effort = 0').run();
        });

        reset();

        res.json({ ok: true });
    });

    return app;
}