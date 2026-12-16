import { MinHeap } from './heap.js';

/**
 * Assigns every chore to whoever has done the least work so far.
 *
 * Two rules, and the first is the one that matters: chores are sorted heaviest
 * first (the LPT heuristic), so the big ones are placed while there is still
 * room to balance them. Handing them out in arbitrary order leaves no slack to
 * compensate with.
 *
 * Touches neither argument: both are copied before anything happens, so the
 * caller's data is exactly as they left it.
 *
 * @param {{id: number, name: string, effort: number}[]} roommates with their running totals
 * @param {{id: number, name: string, effort: number}[]} chores
 * @returns {{assignments: {choreId: number, roommateId: number}[], totals: {id: number, name: string, effort: number}[]}}
 * @throws {Error} when there are no roommates to assign to
 *
 * Time: O(c log c + c log r) — sorting the chores, then one pop and one push
 * per chore. Space: O(r) for the heap.
 */

export function assignChores(roommates, chores) {
    // if there are no roommates, throw an Error
    if (roommates.length === 0) {
        throw new Error('There are no roommates to assign chores to');
    }

    // copy chores into a new array and sort it by effort, heaviest first
    const sortedChores = [...chores].sort((a, b) => b.effort - a.effort);

    // build a MinHeap and push a copy of every roommate into it
    const heap = new MinHeap();

    for (const roommate of roommates) {
        heap.push({ ...roommate });
    }

    // for each chore, pop the lightest roommate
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

    // return { assignments, totals }, where totals are the roommates
    // with their updated effort, sorted by id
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