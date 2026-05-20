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
