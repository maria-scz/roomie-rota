// A min-heap of roommates keyed by accumulated effort. The person who has done
// the least work so far is always at the top.

export class MinHeap {
    constructor() {
        this.items = [];
    }

    // Lower effort wins. The lower id breaks ties so the result is identical
    // on every run, which is what makes the tests reliable.
    isLess(a, b) {
        if (a.effort !== b.effort) return a.effort < b.effort;
        return a.id < b.id;
    }

    size() {
        return this.items.length;
    }

    swap(i, j) {
        [this.items[i], this.items[j]] = [this.items[j], this.items[i]];
    }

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