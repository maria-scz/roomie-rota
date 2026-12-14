import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db.js';
import { createApp } from '../src/app.js';

// Starts the app on a free port and hands back everything a test needs.
// Keeping the plumbing in one place means each test reads as behaviour.
async function startServer() {
    const db = openDb(':memory:');
    const server = createApp(db).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));

    return {
        url: `http://localhost:${server.address().port}`,
        stop() {
            server.close();
            db.close();
        },
    };
}

function postJson(url, body) {
    return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
}

test('POST /roommates creates a roommate with no effort yet', async () => {
    const api = await startServer();

    const res = await postJson(`${api.url}/roommates`, { name: 'Ana' });
    const roommate = await res.json();

    assert.equal(res.status, 201);
    assert.equal(roommate.name, 'Ana');
    assert.equal(roommate.effort, 0);

    api.stop();
});

test('POST /roommates without a name responds 400', async () => {
    const api = await startServer();

    const res = await postJson(`${api.url}/roommates`, {});

    assert.equal(res.status, 400);

    api.stop();
});

test('POST /chores with a negative effort responds 400', async () => {
    const api = await startServer();

    const res = await postJson(`${api.url}/chores`, { name: 'Dishes', effort: -2 });

    assert.equal(res.status, 400);

    api.stop();
});

test('POST /assign balances the chores and saves the new efforts', async () => {
    const api = await startServer();

    await postJson(`${api.url}/roommates`, { name: 'Ana' });
    await postJson(`${api.url}/roommates`, { name: 'Beto' });
    await postJson(`${api.url}/chores`, { name: 'Bathroom', effort: 5 });
    await postJson(`${api.url}/chores`, { name: 'Dishes', effort: 2 });

    const res = await fetch(`${api.url}/assign`, { method: 'POST' });
    const result = await res.json();

    assert.equal(res.status, 200);
    assert.deepEqual(result.assignments, [
        { choreId: 1, roommateId: 1 },
        { choreId: 2, roommateId: 2 },
    ]);

    // The efforts were written to the database, not only returned in the response.
    const roommates = await (await fetch(`${api.url}/roommates`)).json();
    assert.equal(roommates[0].effort, 5);
    assert.equal(roommates[1].effort, 2);

    api.stop();
});

test('GET /assignments returns the latest round with names', async () => {
    const api = await startServer();

    await postJson(`${api.url}/roommates`, { name: 'Ana' });
    await postJson(`${api.url}/roommates`, { name: 'Beto' });
    await postJson(`${api.url}/chores`, { name: 'Bathroom', effort: 5 });
    await postJson(`${api.url}/chores`, { name: 'Dishes', effort: 2 });

    await fetch(`${api.url}/assign`, { method: 'POST' });

    const assignments = await (await fetch(`${api.url}/assignments`)).json();

    assert.equal(assignments.length, 2);
    assert.equal(assignments[0].chore, 'Bathroom');
    assert.equal(assignments[0].roommate, 'Ana');
    assert.equal(assignments[1].chore, 'Dishes');
    assert.equal(assignments[1].roommate, 'Beto');

    api.stop();
});


test('POST /reset clears efforts and assignments', async () => {
    const api = await startServer();

    // create roommates
    await postJson(`${api.url}/roommates`, { name: 'Ana' });
    await postJson(`${api.url}/roommates`, { name: 'Beto' });

    // create a chore
    await postJson(`${api.url}/chores`, {
        name: 'Bathroom',
        effort: 5
    });

    // assign chores
    await fetch(`${api.url}/assign`, { method: 'POST' });

    // reset
    const resetRes = await fetch(`${api.url}/reset`, {
        method: 'POST'
    });

    assert.equal(resetRes.status, 200);

    // check roommate efforts
    const roommates = await (await fetch(`${api.url}/roommates`)).json();

    assert.equal(roommates[0].effort, 0);
    assert.equal(roommates[1].effort, 0);

    // check assignment history
    const assignments = await (await fetch(`${api.url}/assignments`)).json();

    assert.deepEqual(assignments, []);

    api.stop();
});