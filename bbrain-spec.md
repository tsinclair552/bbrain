# Brian's Brain - Cellular Automata Simulator

## Overview

The universe of Brian's Brain is a 64x64 two-dimensional orthogonal grid of square cells, each of which is in one of three possible states: on, dying or off. Every cell interacts with its eight neighbours, which are the cells that are horizontally, vertically, or diagonally adjacent. At each step in time, the following transitions occur:

1. (Birth): A **Dead** cell becomes **Live** if it has exactly **two** neighbors in the **On** state.
2. (Live to Dying): Any cell that is currently **On** must transition to the **Dying** state in
the next step.
3. (Dying to Dead): Any cell that is currently **Dying** must transition back to the **Off** state
in the next step.

*(Note: Neighbors in the "Dying" state do not count toward triggering new cells; only "Live" neighbors can trigger a
 birth.)*


## UI Layout

Create an app with the following user interface:

- 64x64 2D grid of square cells centered on the page
- Start button 
- Pause button
- Reset button
- Stop button
- Numeric counter labelled Cycles
- An Input with Stepper widget called Grid Density that allows the user to set the percentage of the grid squares to be randomly set to 'live' at the beginning of a new cycle. The range is from 100 to 1 and the default value is 50.
- A Dropdown Menu labelled 'Vibe' which controls the color theme of the simulation (as listed below). The choices are "Neural Pulse", "Heatmap", "Cyberpunk" and "Minimalist". The default will be "Neural Pulse". When a color theme is selected, the current state of the grid should be refreshed with the colors associated with the selected theme.

Use the project file BBrain.html as a baseline guide for the WebUI. Use the design pattern file DESIGN.md for any UI updates or changes.

The app should not include a Web browser but rather open a new page in the default system Web browser. The user should be able to launch this both from the command line and also from an application bundle named BBrain. The application bundle will then launch the command line tool. The command line tool will be named bbrain. When the application detects an OnCLose event from the window where the application is running, the application should wait 2 seconds and then exit.

### Colors for Each Cell State Based on User-chosen Theme

### 1. Theme: "Neural Pulse" 

*   **Off (State 0):** `#050505` (Deep Black) — *The void/inactivity.*
*   **On (State 1):** `#00F2FF` (Electric Cyan) — *The sudden spark of activity.*
*   **Dying (State 2):** `#7000FF` (Deep Violet) — *The fading electrical residue.*

---

### 2. Theme: "Heatmap" 

*   **Off (State 0):** `#1a1a1a` (Dark Charcoal) — *Cold/Stable.*
*   **On (State 1):** `#FFFFFF` (Pure White) — *Maximum heat/energy.*
*   **Dying (State 2):** `#FF4500` (Orange Red) — *Cooling down.*

---

### 3. Theme: "Cyberpunk" 

*   **Off (State 0):** `#000000` (Black)
*   **On (State 1):** `#FF007F` (Neon Pink) — *The shock.*
*   **Dying (State 2):** `#00FF9F` (Spring Green) — *The afterglow.*

---

### 4. Theme: "Minimalist" 

*   **Off (State 0):** `#222222` (Dark Gray)
*   **On (State 1):** `#FFFFFF` (White)
*   **Dying (State 2):** `#888888` (Medium Gray)

