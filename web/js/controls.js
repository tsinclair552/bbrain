class Controls {
    constructor(grid, renderer) {
        this.grid = grid;
        this.renderer = renderer;
        this.timer = null;
        this.running = false;
        this.cycleCount = 0;

        this.startBtn = document.getElementById('btn-start');
        this.pauseBtn = document.getElementById('btn-pause');
        this.resetBtn = document.getElementById('btn-reset');
        this.stopBtn = document.getElementById('btn-stop');
        this.cycleDisplay = document.getElementById('cycle-count');
        this.densityInput = document.getElementById('density-input');

        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.stopBtn.addEventListener('click', () => this.stop());
    }

    getDensity() {
        const val = parseInt(this.densityInput.value);
        if (isNaN(val)) return 50;
        return Math.max(1, Math.min(100, val));
    }

    start() {
        if (this.running) return;
        if (this.grid.current.every(v => v === STATE.OFF)) {
            this.grid.randomize(this.getDensity());
            this.renderer.render();
            this.cycleCount = 0;
            this.updateCycleDisplay();
        }
        this.running = true;
        this.timer = setInterval(() => {
            this.grid.tick();
            this.renderer.render();
            this.cycleCount++;
            this.updateCycleDisplay();
        }, 1000);
    }

    pause() {
        if (!this.running) return;
        this.running = false;
        clearInterval(this.timer);
        this.timer = null;
    }

    reset() {
        this.pause();
        this.grid.randomize(this.getDensity());
        this.renderer.render();
        this.cycleCount = 0;
        this.updateCycleDisplay();
    }

    stop() {
        this.pause();
        this.grid.clear();
        this.renderer.render();
        this.cycleCount = 0;
        this.updateCycleDisplay();
    }

    updateCycleDisplay() {
        this.cycleDisplay.textContent = String(this.cycleCount).padStart(6, '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
}
