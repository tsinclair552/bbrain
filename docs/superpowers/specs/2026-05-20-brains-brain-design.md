# Brian's Brain — Cellular Automata Simulator

## Overview

A Brian's Brain cellular automata simulator with a 64×64 grid, served by a lightweight Go HTTP server and rendered in the user's default web browser. Ships as a CLI tool (`bbrain`) and a macOS application bundle (`BBrain.app`).

## Architecture

```
┌─────────────┐     HTTP      ┌──────────────────────┐
│  Go Server   │◄────────────►│  Browser (Client)    │
│  :8080       │              │                      │
│  main.go     │  /heartbeat  │  index.html          │
│              │◄────────────►│  grid.js             │
│              │              │  renderer.js         │
│              │  /shutdown   │  controls.js         │
│              │◄────────────►│  themes.js           │
└──────┬──────┘              └──────────────────────┘
       │
       ▼
  macOS BBrain.app
  (wrapper bundle)
```

## Project Structure

```
bbrain/
├── cmd/
│   └── bbrain/
│       └── main.go              # Go server
├── web/
│   ├── index.html               # Main UI
│   └── js/
│       ├── grid.js               # Grid state + Brian's Brain rules
│       ├── renderer.js           # DOM-based grid renderer
│       ├── controls.js           # UI event handlers
│       └── themes.js             # Color theme definitions
├── README.md                     # User documentation
├── build-app.sh                  # macOS app bundle script
└── go.mod
```

## Go Server (`cmd/bbrain/main.go`)

- Serves `web/` via `http.FileServer`
- Auto-selects port (default 8080)
- Opens `http://localhost:PORT` in default browser via `open` (macOS) / `xdg-open` (Linux)
- `/heartbeat` endpoint — client pings every 500ms; server exits 2s after heartbeats stop
- `/shutdown` endpoint — fires on `beforeunload` for immediate server shutdown
- Handles SIGINT/SIGTERM for terminal users
- Flags: `--port` (default 8080), `--no-open`

## Client Simulation

### Grid (`grid.js`)

- 64×64 `Uint8Array` (3 states: 0=Off, 1=On, 2=Dying)
- Double-buffered: read from `current`, write to `next`, swap each tick
- Rules per tick:
  1. Dead (0) → Live (1) if exactly 2 live neighbors
  2. Live (1) → Dying (2) always
  3. Dying (2) → Dead (0) always
- Moore neighborhood (8 directions)
- Only Live (state 1) neighbors count toward births
- Random seeding based on density percentage

### Renderer (`renderer.js`)

- Creates 4096 `<div>` elements in a 64×64 CSS grid
- Each cell is a `grid-pixel` div with `grid-area` positioning
- On each frame: iterates cells, applies theme color via `element.style.backgroundColor`
- Uses `requestAnimationFrame` for smooth rendering
- Ticks at 1s intervals (controlled via `setInterval`)

### Controls (`controls.js`)

| Control | Action |
|---------|--------|
| **Start** | Seeds grid with random live cells (at density %), begins 1s tick loop |
| **Pause** | Pauses tick timer (preserves current state) |
| **Reset** | Stops timer, clears all cells to Off, re-seeds at current density |
| **Stop** | Pauses + resets grid to empty |
| **Density** | Number input (1–100, default 50) — % of cells set to Live on Start/Reset |
| **Vibe** | Dropdown selecting color theme — immediately re-renders all cells |
| **Cycles** | Numeric counter incrementing each tick |

### Themes (`themes.js`)

| Theme | Off (0) | On (1) | Dying (2) |
|-------|---------|--------|-----------|
| Neural Pulse | `#050505` | `#00F2FF` | `#7000FF` |
| Heatmap | `#1a1a1a` | `#FFFFFF` | `#FF4500` |
| Cyberpunk | `#000000` | `#FF007F` | `#00FF9F` |
| Minimalist | `#222222` | `#FFFFFF` | `#888888` |

Default: **Neural Pulse**

## UI Layout

Based on `BBrain.html` with Apple design system (`DESIGN.md`):

- **Top nav**: Black bar with "Brian's Brain" title
- **Controls bar**: Frosted glass strip below nav with Start/Pause/Reset/Stop buttons, Cycles counter, Density input, Vibe dropdown
- **Main area**: 64×64 grid centered on page with subtle grid lines
- **Footer**: Simple "Brian's Brain" credit line

## macOS App Bundle

`build-app.sh` creates `BBrain.app`:

```
BBrain.app/
└── Contents/
    ├── Info.plist
    └── MacOS/
        └── bbrain      # compiled Go binary
```

The binary is the same `bbrain` CLI tool — the app bundle simply wraps it. Launching `BBrain.app` runs `bbrain` which starts the server and opens the browser.

## OnClose Detection

1. Browser `beforeunload` sends `/shutdown` request
2. Page also pings `/heartbeat` every 500ms
3. If heartbeats stop (tab closed without `beforeunload`), server detects absence for ≥2s
4. Server waits 2s, then calls `os.Exit(0)`
5. Ctrl+C (SIGINT) also triggers immediate shutdown

## README

A `README.md` at the repo root documents:
- What Brian's Brain is (cellular automaton rules)
- How to install (Go build, or download pre-built binary)
- How to run (`bbrain` or open `BBrain.app`)
- Available themes and controls
- Build instructions for the macOS bundle

## Implementation Order

1. Go module init + HTTP server (`cmd/bbrain/main.go`, `go.mod`)
2. Client-side grid engine (`grid.js`, `themes.js`)
3. DOM renderer (`renderer.js`)
4. Controls wiring (`controls.js`)
5. Main HTML page (`index.html`)
6. Heartbeat/shutdown logic (server + client)
7. `README.md`
8. macOS app bundle script (`build-app.sh`)
