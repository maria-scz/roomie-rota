import test from 'node:test';
import assert from 'node:assert/strict';
import { MinHeap } from '../src/logic/heap.js';

// Roommates look like { id, name, effort }.
const ana = { id: 1, name: 'Ana', effort: 5 };
const beto = { id: 2, name: 'Beto', effort: 1 };
const cata = { id: 3, name: 'Cata', effort: 3 };

// a new heap has size 0, and pop() on it returns undefined
test('new heap is empty', () => {
    const heap = new MinHeap();

    assert.equal(heap.size(), 0);
    assert.equal(heap.pop(), undefined);
});


// push three roommates with efforts 5, 1 and 3,
// then check pop() returns them in the order 1, 3, 5
test('roommates come out in order of least effort', () => {
    const heap = new MinHeap();

    heap.push(ana);
    heap.push(beto);
    heap.push(cata);

    assert.equal(heap.pop(), beto);
    assert.equal(heap.pop(), cata);
    assert.equal(heap.pop(), ana);
});

// two roommates with the same effort come out in id order
// (that's what isLess does with the tie)
test('same effort comes out in id order', () => {
    const heap = new MinHeap();

    const roommate1 = { id: 3, name: 'Cata', effort: 2 };
    const roommate2 = { id: 1, name: 'Ana', effort: 2 };
    const roommate3 = { id: 2, name: 'Beto', effort: 2 };

    heap.push(roommate1);
    heap.push(roommate2);
    heap.push(roommate3);

    assert.equal(heap.pop(), roommate2);
    assert.equal(heap.pop(), roommate3);
    assert.equal(heap.pop(), roommate1);
});

// push something new after a pop, and check the smallest
// is still the one that comes out next
test('heap works after pushing new items following a pop', () => {
    const heap = new MinHeap();

    heap.push(ana);
    heap.push(beto);

    assert.equal(heap.pop(), beto);

    heap.push(cata);

    assert.equal(heap.pop(), cata);
    assert.equal(heap.pop(), ana);
});