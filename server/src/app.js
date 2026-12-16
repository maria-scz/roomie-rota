import express from 'express';
import cors from 'cors';
import { assignChores } from './logic/rota.js';

/**
 * Builds the Express app around an open database.
 *
 * The database is injected, so tests run against ':memory:' and production
 * against a file, with no cleanup needed between tests.
 *
 * @param {import('better-sqlite3').Database} db
 * @returns {import('express').Express}
 */
export function createApp(db) {
    const app = express();
    app.use(cors());
    app.use(express.json());

    /**
     * GET /roommates — everyone, with their running effort totals, by id.
     * @returns 200 array of roommates
     */
    app.get('/roommates', (req, res) => {
        const roommates = db.prepare(`
            SELECT * FROM roommates
            ORDER BY id
        `).all();

        res.json(roommates);
    });

    /**
     * POST /roommates — add one from { name }. Effort starts at zero.
     * Responds with the row as stored, not with the request body, so the
     * client sees the defaults the database filled in.
     * @returns 201 the new roommate · 400 missing or blank name
     */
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

    /**
     * GET /chores — all chores, heaviest first, ties broken by id so the
     * order is the same on every request.
     * @returns 200 array of chores
     */
    app.get('/chores', (req, res) => {
        const chores = db.prepare(`
            SELECT * FROM chores
            ORDER BY effort DESC, id ASC
        `).all();

        res.json(chores);
    });

    /**
     * POST /chores — add one from { name, effort }.
     * Effort has to be a positive number: a chore worth zero or less would
     * distort the balance it is supposed to measure.
     * @returns 201 the new chore · 400 bad name or effort
     */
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

    /**
     * POST /assign — run a round and save it.
     *
     * Reads the current state, hands it to assignChores, and writes the result
     * back. The whole write is one transaction: updating everyone's totals and
     * then failing partway through the assignment rows would leave people
     * carrying points with no record of what for, and no way to reconstruct it.
     *
     * The round is stamped with a full timestamp rather than a date, so two
     * rounds on the same day stay distinguishable.
     *
     * @returns 200 { assignments, totals } · 400 no roommates to assign to
     */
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

    /**
     * GET /assignments — the most recent round, with names instead of ids.
     * The subquery on MAX(assigned_on) is what keeps it to one round.
     * @returns 200 array of { id, assigned_on, chore, roommate }
     */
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

    /**
     * POST /reset — clear the balance and start the season over.
     * Both operations in one transaction: deleting the history while leaving
     * the totals standing would be worse than doing nothing.
     * @returns 200 { ok: true }
     */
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