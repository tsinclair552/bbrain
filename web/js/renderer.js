class Renderer {
    constructor(grid, container, theme) {
        this.grid = grid;
        this.container = container;
        this.theme = theme;
        this.cells = [];

        container.style.display = 'grid';
        container.style.gridTemplateColumns = `repeat(${grid.size}, 1fr)`;
        container.style.gridTemplateRows = `repeat(${grid.size}, 1fr)`;

        for (let i = 0; i < grid.size * grid.size; i++) {
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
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
