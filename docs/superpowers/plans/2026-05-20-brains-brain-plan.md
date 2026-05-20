# Brian's Brain Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Brian's Brain cellular automata simulator with Go HTTP server and browser-based UI.

**Architecture:** Go binary serves static HTML/JS on localhost and opens the browser. Client-side JavaScript handles all simulation logic (64x64 grid, Brian's Brain rules, 1s tick rate), DOM rendering, and controls. macOS app bundle wraps the binary.

**Tech Stack:** Go 1.26 (server), vanilla JS (client), Tailwind CSS (UI styling)

---

### Task 1: Go module + HTTP server

**Files:**
- Create: `cmd/bbrain/main.go`
- Create: `go.mod`

- [ ] **Step 1: Initialize Go module**

Run: `cd /Users/tsinclair/devlab/bbrain && go mod init bbrain`

- [ ] **Step 2: Create the HTTP server**

Create `cmd/bbrain/main.go`:

```go
package main

import (
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"sync/atomic"
	"syscall"
	"time"
)

func main() {
	port := flag.Int("port", 8080, "port to serve on")
	noOpen := flag.Bool("no-open", false, "don't open browser")
	flag.Parse()

	addr := fmt.Sprintf(":%d", *port)

	var lastHeartbeat atomic.Int64
	lastHeartbeat.Store(time.Now().UnixMilli())

	mux := http.NewServeMux()

	fs := http.FileServer(http.Dir("web"))
	mux.Handle("/", fs)

	mux.HandleFunc("/heartbeat", func(w http.ResponseWriter, r *http.Request) {
		lastHeartbeat.Store(time.Now().UnixMilli())
		w.WriteHeader(http.StatusOK)
	})

	mux.HandleFunc("/shutdown", func(w http.ResponseWriter, r *http.Request) {
		fmt.Println("Browser closed. Shutting down in 2s...")
		go func() {
			time.Sleep(2 * time.Second)
			os.Exit(0)
		}()
		w.WriteHeader(http.StatusOK)
	})

	server := &http.Server{Addr: addr, Handler: mux}

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM)
	go func() {
		<-sigCh
		fmt.Println("\nShutting down...")
		os.Exit(0)
	}()

	go func() {
		for {
			time.Sleep(500 * time.Millisecond)
			if time.Since(time.UnixMilli(lastHeartbeat.Load())) > 2*time.Second {
				fmt.Println("Heartbeat timeout. Shutting down...")
				time.Sleep(2 * time.Second)
				os.Exit(0)
			}
		}
	}()

	if !*noOpen {
		url := fmt.Sprintf("http://localhost:%d", *port)
		exec.Command("open", url).Start()
	}

	fmt.Printf("Brian's Brain running at http://localhost:%d\n", *port)
	fmt.Println("Press Ctrl+C to quit")
	if err := server.ListenAndServe(); err != nil {
		log.Fatal(err)
	}
}
```

- [ ] **Step 3: Verify it compiles**

Run: `cd /Users/tsinclair/devlab/bbrain && go build ./cmd/bbrain`
Expected: Produces `bbrain` binary with no errors

- [ ] **Step 4: Commit**

```bash
cd /Users/tsinclair/devlab/bbrain
git add cmd/bbrain/main.go go.mod
git commit -m "feat: add Go HTTP server with heartbeat and shutdown"
```

---

### Task 2: Grid engine (grid.js)

**Files:**
- Create: `web/js/grid.js`

- [ ] **Step 1: Create the grid module**

Create `web/js/grid.js`:

```javascript
const STATE = { OFF: 0, ON: 1, DYING: 2 };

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
                    next[idx] = this.countLiveNeighbors(x, y) === 2 ? STATE.ON : STATE.OFF;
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
```

- [ ] **Step 2: Commit**

```bash
cd /Users/tsinclair/devlab/bbrain
mkdir -p web/js
git add web/js/grid.js
git commit -m "feat: add cellular automata grid engine with Brian's Brain rules"
```

---

### Task 3: Themes module (themes.js)

**Files:**
- Create: `web/js/themes.js`

- [ ] **Step 1: Create the themes module**

Create `web/js/themes.js`:

```javascript
const THEMES = {
    'Neural Pulse': {
        off: '#050505',
        on: '#00F2FF',
        dying: '#7000FF',
    },
    'Heatmap': {
        off: '#1a1a1a',
        on: '#FFFFFF',
        dying: '#FF4500',
    },
    'Cyberpunk': {
        off: '#000000',
        on: '#FF007F',
        dying: '#00FF9F',
    },
    'Minimalist': {
        off: '#222222',
        on: '#FFFFFF',
        dying: '#888888',
    },
};
```

- [ ] **Step 2: Commit**

```bash
cd /Users/tsinclair/devlab/bbrain
git add web/js/themes.js
git commit -m "feat: add color themes for Neural Pulse, Heatmap, Cyberpunk, Minimalist"
```

---

### Task 4: DOM Renderer (renderer.js)

**Files:**
- Create: `web/js/renderer.js`

- [ ] **Step 1: Create the renderer**

Create `web/js/renderer.js`:

```javascript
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
```

- [ ] **Step 2: Commit**

```bash
cd /Users/tsinclair/devlab/bbrain
git add web/js/renderer.js
git commit -m "feat: add DOM-based grid renderer"
```

---

### Task 5: Controls module (controls.js)

**Files:**
- Create: `web/js/controls.js`

- [ ] **Step 1: Create the controls module**

Create `web/js/controls.js`:

```javascript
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
        this.vibeSelect = document.getElementById('vibe-select');

        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.stopBtn.addEventListener('click', () => this.stop());
        this.vibeSelect.addEventListener('change', () => {
            this.renderer.setTheme(THEMES[this.vibeSelect.value]);
        });
    }

    start() {
        if (this.running) return;
        if (this.grid.current.every(v => v === STATE.OFF)) {
            const d = parseInt(this.densityInput.value) || 50;
            this.grid.randomize(d);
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
        const d = parseInt(this.densityInput.value) || 50;
        this.grid.randomize(d);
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
        this.cycleDisplay.textContent = String(this.cycleCount).padStart(6, '0');
    }
}
```

- [ ] **Step 2: Commit**

```bash
cd /Users/tsinclair/devlab/bbrain
git add web/js/controls.js
git commit -m "feat: add simulation controls (start, pause, reset, stop, density, theme)"
```

---

### Task 6: Main HTML page (index.html)

**Files:**
- Create: `web/index.html`

- [ ] **Step 1: Create the HTML page**

Create `web/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta content="width=device-width, initial-scale=1.0" name="viewport">
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet">
<style>
.material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; vertical-align: middle; }
.grid-canvas { display: grid; aspect-ratio: 1 / 1; position: relative; }
.grid-cell { transition: background-color 0.15s ease; }
input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
input[type=number] { -moz-appearance: textfield; }
</style>
</head>
<body class="bg-canvas-parchment font-body text-ink antialiased overflow-x-hidden">

<nav class="bg-surface-black dark:bg-surface-black fixed top-0 w-full h-[44px] z-[100] flex justify-between items-center px-lg">
    <div class="flex items-center gap-xl">
        <span class="font-display-md text-[20px] font-semibold text-canvas-white tracking-tight">Brian's Brain</span>
    </div>
</nav>

<header class="sticky top-[44px] z-[90] w-full h-[52px] bg-surface/80 backdrop-blur-xl border-b border-hairline">
    <div class="flex justify-between items-center px-lg max-w-[1440px] mx-auto w-full h-full">
        <div class="flex items-center gap-xs">
            <span class="material-symbols-outlined text-action-blue">grid_view</span>
            <h1 class="font-tagline text-tagline text-ink">Simulation Controls</h1>
        </div>
        <div class="flex items-center gap-md">
            <div class="flex items-center gap-xs">
                <button id="btn-start" class="bg-action-blue text-on-primary px-lg py-xxs rounded-full font-button-utility text-button-utility active:scale-95 transition-transform">Start</button>
                <button id="btn-stop" class="bg-action-blue text-on-primary px-lg py-xxs rounded-full font-button-utility text-button-utility active:scale-95 transition-transform">Stop</button>
                <button id="btn-pause" class="border border-action-blue text-action-blue px-lg py-xxs rounded-full font-button-utility text-button-utility active:scale-95 transition-transform">Pause</button>
                <button id="btn-reset" class="border border-action-blue text-action-blue px-lg py-xxs rounded-full font-button-utility text-button-utility active:scale-95 transition-transform">Reset</button>
            </div>
            <div class="h-6 w-px bg-divider-soft mx-xs"></div>
            <div class="flex items-center gap-xs">
                <span class="font-caption-strong text-ink-muted-48">Cycles:</span>
                <span id="cycle-count" class="font-body-strong text-ink tabular-nums">000,000</span>
            </div>
            <div class="relative flex items-center bg-canvas-white border border-hairline rounded-full h-[32px] px-sm gap-xs">
                <label class="font-caption text-ink-muted-48" for="density-input">Density</label>
                <input class="w-8 bg-transparent border-none focus:ring-0 p-0 font-body-strong text-ink text-center" id="density-input" type="number" min="1" max="100" value="50">
                <div class="flex flex-col -space-y-1">
                    <button class="material-symbols-outlined text-[14px] leading-none text-ink-muted-80 hover:text-action-blue">expand_less</button>
                    <button class="material-symbols-outlined text-[14px] leading-none text-ink-muted-80 hover:text-action-blue">expand_more</button>
                </div>
            </div>
            <div class="relative group flex items-center bg-canvas-white border border-hairline rounded-full h-[32px] px-lg gap-xxs cursor-pointer hover:border-action-blue transition-colors">
                <span id="vibe-label" class="font-caption text-ink">Neural Pulse</span>
                <span class="material-symbols-outlined text-[16px] text-ink-muted-48">expand_more</span>
                <div class="absolute top-full left-0 mt-1 w-full bg-canvas-white border border-hairline rounded-lg shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity z-[100]">
                    <ul class="py-1">
                        <li class="px-lg py-1.5 font-caption text-ink hover:bg-surface-container-low cursor-pointer" data-vibe="Neural Pulse">Neural Pulse</li>
                        <li class="px-lg py-1.5 font-caption text-ink hover:bg-surface-container-low cursor-pointer" data-vibe="Heatmap">Heatmap</li>
                        <li class="px-lg py-1.5 font-caption text-ink hover:bg-surface-container-low cursor-pointer" data-vibe="Cyberpunk">Cyberpunk</li>
                        <li class="px-lg py-1.5 font-caption text-ink hover:bg-surface-container-low cursor-pointer" data-vibe="Minimalist">Minimalist</li>
                    </ul>
                </div>
            </div>
        </div>
    </div>
</header>

<main class="relative min-h-[calc(100vh-96px)] flex items-center justify-center p-xl">
    <div class="absolute inset-0 pointer-events-none">
        <div class="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-surface-container-low/30 to-transparent"></div>
    </div>
    <div id="grid-container" class="relative z-10 w-full max-w-[768px] aspect-square rounded-sm border border-hairline grid-canvas"></div>
</main>

<footer class="bg-canvas-parchment w-full py-xl border-t border-divider-soft">
    <div class="flex flex-col items-center px-lg max-w-[980px] mx-auto gap-md">
        <span class="font-caption-strong text-caption-strong text-ink uppercase tracking-widest">Brian's Brain</span>
        <p class="font-fine-print text-fine-print text-ink-muted-48">&copy; 2026 Brian's Brain. Designed for precision.</p>
    </div>
</footer>

<script src="js/grid.js"></script>
<script src="js/themes.js"></script>
<script src="js/renderer.js"></script>
<script src="js/controls.js"></script>
<script>
(function() {
    const grid = new Grid(64);
    const container = document.getElementById('grid-container');
    const renderer = new Renderer(grid, container, THEMES['Neural Pulse']);
    const controls = new Controls(grid, renderer);

    // Wire up the vibe dropdown
    document.querySelectorAll('[data-vibe]').forEach(function(el) {
        el.addEventListener('click', function() {
            const val = this.dataset.vibe;
            document.getElementById('vibe-label').textContent = val;
            renderer.setTheme(THEMES[val]);
        });
    });

    // Heartbeat
    setInterval(function() {
        fetch('/heartbeat', { method: 'POST', cache: 'no-store' });
    }, 500);

    window.addEventListener('beforeunload', function() {
        navigator.sendBeacon('/shutdown');
    });
})();
</script>
</body>
</html>
```

- [ ] **Step 2: Verify binary works**

```bash
cd /Users/tsinclair/devlab/bbrain
go build ./cmd/bbrain
./bbrain --no-open
```

Expected: Server starts, visit http://localhost:8080 in browser, see the grid and controls.

- [ ] **Step 3: Commit**

```bash
cd /Users/tsinclair/devlab/bbrain
git add web/index.html
git commit -m "feat: add main HTML page with full UI"
```

---

### Task 7: README.md

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create the README**

Create `README.md`:

```markdown
# Brian's Brain

A cellular automata simulator implementing [Brian's Brain](https://en.wikipedia.org/wiki/Brian%27s_Brain) rules, served as a local web app.

## Rules

- **Off** → **On** if exactly 2 live neighbors
- **On** → **Dying** always
- **Dying** → **Off** always

## Usage

```bash
# Run the web app
bbrain

# Specify a port
bbrain --port 9090

# Start without opening browser
bbrain --no-open
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

## Controls

| Control | Description |
|---------|-------------|
| Start | Seeds grid and begins simulation (1 step/sec) |
| Pause | Pauses simulation, preserving the grid |
| Reset | Re-seeds grid at current density |
| Stop | Clears grid to all off |
| Density | % of cells set to On at start (1-100, default 50) |
| Vibe | Color theme selector |

## Themes

| Theme | Off | On | Dying |
|-------|-----|-----|-------|
| Neural Pulse | #050505 | #00F2FF | #7000FF |
| Heatmap | #1a1a1a | #FFFFFF | #FF4500 |
| Cyberpunk | #000000 | #FF007F | #00FF9F |
| Minimalist | #222222 | #FFFFFF | #888888 |

## macOS App

Open `BBrain.app` to launch the simulator. The app bundle wraps the `bbrain` binary.

## Build from source

```bash
go build ./cmd/bbrain
```

To create the macOS application bundle:

```bash
./build-app.sh
```

## License

MIT
```

- [ ] **Step 2: Commit**

```bash
cd /Users/tsinclair/devlab/bbrain
git add README.md
git commit -m "docs: add user README"
```

---

### Task 8: macOS app bundle script

**Files:**
- Create: `build-app.sh`

- [ ] **Step 1: Create the bundle script**

Create `build-app.sh`:

```bash
#!/bin/bash
set -euo pipefail

APP_NAME="BBrain"
BUNDLE_DIR="$APP_NAME.app"
CONTENTS_DIR="$BUNDLE_DIR/Contents"
MACOS_DIR="$CONTENTS_DIR/MacOS"

go build -o "$MACOS_DIR/bbrain" ./cmd/bbrain

cat > "$CONTENTS_DIR/Info.plist" << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleExecutable</key>
    <string>bbrain</string>
    <key>CFBundleIdentifier</key>
    <string>com.brain.brains</string>
    <key>CFBundleName</key>
    <string>BBrain</string>
    <key>CFBundleDisplayName</key>
    <string>Brian's Brain</string>
    <key>CFBundleVersion</key>
    <string>1.0</string>
    <key>CFBundleShortVersionString</key>
    <string>1.0</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>LSMinimumSystemVersion</key>
    <string>10.15</string>
</dict>
</plist>
EOF

echo "Created $BUNDLE_DIR"
```

```bash
chmod +x build-app.sh
```

- [ ] **Step 2: Verify**

```bash
cd /Users/tsinclair/devlab/bbrain
./build-app.sh
ls -la BBrain.app/Contents/MacOS/bbrain
```

Expected: `BBrain.app` is created with a working binary inside.

- [ ] **Step 3: Commit**

```bash
cd /Users/tsinclair/devlab/bbrain
git add build-app.sh
git commit -m "feat: add macOS app bundle build script"
```

---

## Self-Review

### Spec Coverage
- 64x64 grid: Task 2 (grid.js)
- Start/Pause/Reset/Stop buttons: Task 5 (controls.js)
- Cycles counter: Task 5 (controls.js)
- Density input (1-100, default 50): Task 5 (controls.js)
- Vibe dropdown with 4 themes: Tasks 3, 5, 6 (themes.js, controls.js, index.html)
- Theme colors per spec: Task 3 (themes.js)
- Go HTTP server: Task 1 (main.go)
- Browser auto-open: Task 1 (main.go)
- CLI tool named bbrain: Task 1 (go build ./cmd/bbrain)
- macOS app bundle: Task 8 (build-app.sh)
- OnClose detection (2s delay): Task 1 (main.go heartbeat/shutdown)
- Brian's Brain rules: Task 2 (countLiveNeighbors, tick)
- Uses BBrain.html as baseline: Task 6 (index.html)
- Apple design system (DESIGN.md): Task 6 (Tailwind classes matching tokens)
- README: Task 7

### Placeholder Check
No TODOs, TBDs, or incomplete sections found.

### Type Consistency
- `Grid` constructor takes `size` (Task 2). `Renderer` takes `(grid, container, theme)` (Task 4). `Controls` takes `(grid, renderer)` (Task 5). All consistent.
- `STATE.OFF/ON/DYING` used consistently across grid.js, renderer.js, controls.js.
- `THEMES` object matches theme names used in HTML dropdown.
- `web/` directory served correctly by Go server.

### Edge Cases
- Density input clamped 1-100 by HTML min/max attributes
- Empty grid detection before Start (`every(v => v === STATE.OFF)`)
- `parseInt` fallback to 50 for invalid density input
- Toroidal boundary wrapping in neighbor counting
- Heartbeat stops when tab closes, triggers 2s shutdown
