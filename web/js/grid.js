const STATE = { OFF: 0, ON: 1, DYING: 2 };
const BIRTH_THRESHOLD = 2;

class Grid {
    constructor(size) {
        this.size = size;
        this.current = new Uint8Array(size * size);
        this.next = new Uint8Array(size * size);
    }

    index(x, y) {
        return y * this.size + x;
    }

    countLiveNeighbors(x, y) {
        let count = 0;
        const size = this.size;
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const nx = (x + dx + size) % size;
                const ny = (y + dy + size) % size;
                if (this.current[this.index(nx, ny)] === STATE.ON) count++;
            }
        }
        return count;
    }

    tick() {
        const size = this.size;
        const cur = this.current;
        const next = this.next;
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const idx = this.index(x, y);
                const cell = cur[idx];
                if (cell === STATE.ON) {
                    next[idx] = STATE.DYING;
                } else if (cell === STATE.DYING) {
                    next[idx] = STATE.OFF;
                } else {
                    next[idx] = this.countLiveNeighbors(x, y) === BIRTH_THRESHOLD ? STATE.ON : STATE.OFF;
                }
            }
        }
        [this.current, this.next] = [this.next, this.current];
    }

    randomize(density) {
        for (let i = 0; i < this.current.length; i++) {
            this.current[i] = Math.random() * 100 < density ? STATE.ON : STATE.OFF;
        }
        this.next.fill(STATE.OFF);
    }

    clear() {
        this.current.fill(STATE.OFF);
        this.next.fill(STATE.OFF);
    }
}
