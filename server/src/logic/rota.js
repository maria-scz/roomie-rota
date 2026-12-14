import { MinHeap } from './heap.js';

// Assigns every chore to whoever has done the least work so far.
// Heavy chores go first, while there is still room to balance them out.
// Neither argument is modified — the caller gets new objects back.

export function assignChores(roommates, chores) {
    // TODO: if there are no roommates, throw an Error — there is nobody to assign to
    if (roommates.length === 0) {
        throw new Error('There are no roommates to assign chores to');
    }

    // TODO: copy chores into a new array and sort it by effort, heaviest first
    const sortedChores = [...chores].sort((a, b) => b.effort - a.effort);

    // TODO: build a MinHeap and push a copy of every roommate into it
    const heap = new MinHeap();

    for (const roommate of roommates) {
        heap.push({ ...roommate });
    }

    // TODO: for each chore, pop the lightest roommate, record
    //       { choreId, roommateId }, add the chore's effort to that roommate,
    //       and push them back in
    const assignments = [];

    for (const chore of sortedChores) {
        let roommate = heap.pop();

        assignments.push({
            choreId: chore.id,
            roommateId: roommate.id
        });

        roommate.effort += chore.effort;

        heap.push(roommate);
    }

    // TODO: return { assignments, totals }, where totals are the roommates
    //       with their updated effort, sorted by id
    const totals = [];

    while (heap.size() > 0) {
        totals.push(heap.pop());
    }

    totals.sort((a, b) => a.id - b.id);

    return {
        assignments,
        totals
    };
}