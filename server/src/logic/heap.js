/**
 * A min-heap of roommates keyed by accumulated effort.
 *
 * The chore assigner asks "who is carrying the least work right now" once per
 * chore, and the answer changes after every assignment. A heap answers that in
 * O(log n) instead of re-sorting the list each time.
 *
 * Honest note: for five roommates a sorted array would do. The heap is here
 * because it is the right structure for the question, and because writing one
 * is the point of the exercise.
 */

export class MinHeap {
    constructor() {
        this.items = [];
    }

    /**
     * Orders two roommates. Lower effort wins; the lower id breaks ties.
     *
     * The tie-break is not cosmetic. Without it, two people on the same total
     * would come out in whatever order the array happened to leave them, and
     * the same input could produce different assignments on different runs —
     * tests that pass sometimes and fail others.
     *
     * @param {{id: number, effort: number}} a
     * @param {{id: number, effort: number}} b
     * @returns {boolean} true when a should come out before b
     */
    isLess(a, b) {
        if (a.effort !== b.effort) return a.effort < b.effort;
        return a.id < b.id;
    }

    /**
     * How many items the heap holds.
     * @returns {number}
     */
    size() {
        return this.items.length;
    }

    /**
     * Swaps two positions in the backing array.
     * @param {number} i
     * @param {number} j
     */
    swap(i, j) {
        [this.items[i], this.items[j]] = [this.items[j], this.items[i]];
    }

    /**
     * Adds an item and restores the heap property.
     *
     * The item goes at the end and then climbs: while it is less than its
     * parent, the two trade places. The tree is implicit in the array indices —
     * the parent of i is at Math.floor((i - 1) / 2) — which is why a heap needs
     * no nodes or pointers.
     *
     * @param {{id: number, effort: number}} item
     * Time: O(log n) — at most one swap per level of the tree.
     */
    push(item) {
        this.items.push(item);

        let i = this.items.length - 1;
        let parent = Math.floor((i - 1) / 2);

        while (i > 0 && this.isLess(this.items[i], this.items[parent])) {
            this.swap(i, parent);
            i = parent;
            parent = Math.floor((i - 1) / 2);
        }
    }

    /**
     * Removes and returns the smallest item.
     *
     * Takes the item at the top, moves the last item there to keep the tree's
     * shape, and sinks it: at each step it compares against both children and
     * swaps with the smaller of the two. Comparing against only one child
     * breaks the heap silently.
     *
     * @returns {{id: number, effort: number}|undefined} undefined when empty
     * Time: O(log n).
     */
    pop() {
        if (this.items.length === 0) return undefined;

        const top = this.items[0];
        const last = this.items.pop();

        if (this.items.length > 0) {
            this.items[0] = last;

            let i = 0;
            while (true) {
                const left = 2 * i + 1;
                const right = 2 * i + 2;
                let smallest = i;

                if (left < this.items.length && this.isLess(this.items[left], this.items[smallest])) {
                    smallest = left;
                }
                if (right < this.items.length && this.isLess(this.items[right], this.items[smallest])) {
                    smallest = right;
                }

                if (smallest === i) break;

                this.swap(i, smallest);
                i = smallest;
            }
        }

        return top;
    }
}