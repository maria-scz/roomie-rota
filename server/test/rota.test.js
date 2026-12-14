import test from 'node:test';
import assert from 'node:assert/strict';
import { assignChores } from '../src/logic/rota.js';

// a chore goes to whoever has done the least work
test('assigns a chore to the roommate with the least effort', () => {
    const roommates = [
        { id: 1, name: 'Ana', effort: 10 },
        { id: 2, name: 'Beto', effort: 0 }
    ];

    const chores = [
        { id: 1, name: 'Clean kitchen', effort: 5 }
    ];

    const result = assignChores(roommates, chores);

    assert.deepEqual(result.assignments, [
        { choreId: 1, roommateId: 2 }
    ]);
});

// four chores shared by three roommates
test('distributes chores among three roommates', () => {
    const roommates = [
        { id: 1, name: 'Ana', effort: 0 },
        { id: 2, name: 'Beto', effort: 0 },
        { id: 3, name: 'Cata', effort: 0 }
    ];

    const chores = [
        { id: 1, name: 'Bathroom', effort: 5 },
        { id: 2, name: 'Vacuum', effort: 3 },
        { id: 3, name: 'Dishes', effort: 2 },
        { id: 4, name: 'Trash', effort: 1 }
    ];

    const result = assignChores(roommates, chores);

    assert.deepEqual(result.totals, [
        { id: 1, name: 'Ana', effort: 5 },
        { id: 2, name: 'Beto', effort: 3 },
        { id: 3, name: 'Cata', effort: 3 }
    ]);
});

// the inputs are not modified
test('does not modify the original roommates array', () => {
    const roommates = [
        { id: 1, name: 'Ana', effort: 0 },
        { id: 2, name: 'Beto', effort: 0 }
    ];

    const originalRoommates = structuredClone(roommates);

    const chores = [
        { id: 1, name: 'Bathroom', effort: 5 },
        { id: 2, name: 'Dishes', effort: 2 }
    ];

    assignChores(roommates, chores);

    assert.deepEqual(roommates, originalRoommates);
});

// no roommates throws an Error
test('throws an error when there are no roommates', () => {
    assert.throws(
        () => assignChores([], [{ id: 1, name: 'Bathroom', effort: 5 }]),
        Error
    );
});

// no chores returns empty assignments and unchanged totals
test('returns empty assignments when there are no chores', () => {
    const roommates = [
        { id: 1, name: 'Ana', effort: 5 },
        { id: 2, name: 'Beto', effort: 3 }
    ];

    const result = assignChores(roommates, []);

    assert.deepEqual(result.assignments, []);

    assert.deepEqual(result.totals, [
        { id: 1, name: 'Ana', effort: 5 },
        { id: 2, name: 'Beto', effort: 3 }
    ]);
});