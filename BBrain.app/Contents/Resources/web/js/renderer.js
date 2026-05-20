class Renderer {
    constructor(grid, container, theme) {
        this.grid = grid;
        this.theme = theme;
        this.cells = [];
        const total = grid.size * grid.size;
        for (let i = 0; i < total; i++) {
            const cell = document.createElement('div');
            cell.className = 'grid-pixel';
            cell.style.gridColumn = String((i % grid.size) + 1);
            cell.style.gridRow = String(Math.floor(i / grid.size) + 1);
            container.appendChild(cell);
            this.cells.push(cell);
        }
    }

    setTheme(theme) {
        this.theme = theme;
        this.render();
    }

    render() {
        const cur = this.grid.current;
        const t = this.theme;
        for (let i = 0; i < this.cells.length; i++) {
            const state = cur[i];
            this.cells[i].style.backgroundColor = state === STATE.OFF ? t.off
                : state === STATE.ON ? t.on
                : t.dying;
        }
    }
}
