<div align="center">

# 🫧 To-Do List — Liquid Glass 3D

**Interactive 3D Spatial Task Manager Featuring Fluid Transparent Liquid Glassmorphism, Cursor-Reactive Specular Reflections, and Persistent State**

Built with vanilla **HTML5**, **CSS3**, and **JavaScript** — combining real-time `backdrop-filter` liquid refraction, smooth `requestAnimationFrame` 3D perspective tilt, live completion telemetry, task filtering, and `localStorage` persistence with zero dependencies.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-00c2ff?style=for-the-badge&logo=githubpages&logoColor=white)](https://sagarsen2003.github.io/To-Do-List-Web-app/)

Developed by **[Sagar Sengupta](https://github.com/Sagarsen2003)**

</div>

---

## Demo

### Interactive 3D Liquid Glass Walkthrough

> Live capture showing cursor-driven 3D perspective tilt and specular glass sheen, adding tasks via `#taskInput` / **Add Task**, toggling completion progress, hovering interactive glass pills, and smoothly removing items.

<div align="center">
  <img src="./docs/demo/todo-liquid-glass-demo.gif" alt="To-Do List Liquid Glass 3D Walkthrough Demo" width="100%" />
</div>

### Visual Showcase

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Initial Glass Workspace</strong><br />
      <img src="./docs/screenshots/01-glass-initial.png" alt="Initial empty To-Do List liquid glass workspace" />
    </td>
    <td width="50%" align="center">
      <strong>3D Tilt &amp; Progress Telemetry</strong><br />
      <img src="./docs/screenshots/02-glass-3d-tilt.png" alt="3D tilted glass card with active and completed tasks" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Interactive Hover Glow</strong><br />
      <img src="./docs/screenshots/03-glass-hover-glow.png" alt="Remove button coral hover glow and item spotlight" />
    </td>
    <td width="50%" align="center">
      <strong>Task Removed State</strong><br />
      <img src="./docs/screenshots/04-glass-task-removed.png" alt="To-Do List after removing a task" />
    </td>
  </tr>
</table>

<details>
<summary><strong>View Mobile Responsive Layout (390×844)</strong></summary>
<br />
<div align="center">
  <img src="./docs/screenshots/05-glass-mobile.png" alt="Mobile responsive Liquid Glass To-Do List layout" width="340" />
</div>
</details>

---

## How It Works

The app runs entirely client-side with zero external frameworks. A layered atmospheric backdrop renders organic animated liquid orbs behind a 3D perspective glass container (`#glassCard`), while [`script.js`](./script.js) handles smooth pointer-tracked tilt, safe DOM creation, filtering, progress calculation, and `localStorage` persistence.

### Step-by-Step Working

1. **Fluid Transparent Liquid Glass Surface ([`style.css`](./style.css))**
   - Four morphing `.liquid-orb` layers and a cursor-tracking `#cursorCaustic` glow float inside `.liquid-backdrop`.
   - `#glassCard` composites a translucent gradient over `backdrop-filter: blur(28px) saturate(185%) brightness(1.06)` with an edge-masked prismatic `.glass-rim` and dynamic `.glass-specular` highlight (`--mx`, `--my`).
2. **3D Perspective & Smooth Spring Tilt ([`script.js`](./script.js))**
   - Pointer coordinates update target tilt angles (`--rx`, `--ry`) up to `±7.5°` (`MAX_TILT_DEG = 7.5`) inside `.scene` (`perspective: 1400px`) via an interpolated `requestAnimationFrame` loop.
   - Moving off the viewport returns the card smoothly to flat rest (`.is-resting`), and the **3D Tilt** button (`#tiltToggle`) toggles tilt on or off (also honoring `prefers-reduced-motion`).
3. **Task Input, Validation & Safe DOM Rendering (`addTask()`)**
   - Submitting `#taskForm` (`Enter` or clicking **Add Task**) trims `#taskInput`. Empty/whitespace submissions trigger `.is-invalid` shake feedback on `#inputShell` without adding blank items.
   - Valid tasks prepend to `tasks`, persist to `localStorage` (`liquid_glass_todo_tasks_v1`), and render via `createTaskElement(task)` using `textContent` and SVG `createElementNS` (avoiding `innerHTML` injection).
4. **Completion, Filtering & Removal (`toggleTask()`, `setFilter()`, `removeTask()`)**
   - Clicking a task's check circle or label toggles `completed`, updating `#remainingCount`, `#completedCount`, `#progressFill` width, and `#clearCompletedBtn` visibility.
   - Segmented tabs switch between `all`, `active`, and `completed` views, while **Remove** applies a brief `.is-removing` transition before pruning the item from state and storage.

### Interaction Summary

| User Action | Handler / Mechanism | Visual & State Outcome |
| :--- | :--- | :--- |
| Move pointer across workspace | `pointermove` + `animateTilt()` (`rAF`) | Tilts `#glassCard` in 3D (`±7.5°`), shifts specular sheen & caustic |
| Submit non-empty text | `addTask()` via `Enter` or **Add Task** | Prepends task card, clears `#taskInput`, saves to `localStorage` |
| Submit blank / spaces only | `!text` check in `addTask()` | Replays `.is-invalid` shake on `#inputShell`; list unchanged |
| Click check circle or task text | `toggleTask(id)` | Marks task done, updates progress bar & left/done counters |
| Select **All / Active / Done** | `setFilter(filter)` | Filters `#taskList` and updates contextual empty state |
| Click **Remove** or **Clear Done** | `removeTask(target)` / filter reset | Animates item exit (`.is-removing`) and syncs `localStorage` |
| Click **3D Tilt** toggle | `tiltEnabled` state (`#tiltToggle`) | Toggles interactive 3D tilt smoothly on or off |

### Logic Flow

```mermaid
flowchart TD
    A["Page loads -> loadTasks() reads localStorage"] --> B["renderTasks() updates #taskList & telemetry"]
    C["Pointer moves over window"] --> D{"tiltEnabled?"}
    D -- "Yes" --> E["rAF lerp updates --rx, --ry, --mx, --my & caustic"]
    D -- "No" --> F["Card stays flat (.is-resting)"]
    G["Submit #taskForm (Enter / Add Task)"] --> H{"taskInput.value.trim()?"}
    H -- "Empty" --> I["Trigger .is-invalid shake on #inputShell"]
    H -- "Valid text" --> J["Prepend task, saveTasks(), renderTasks()"]
    K["Click task check / Remove / Filter / Clear Done"] --> L["Update tasks state, saveTasks(), re-render"]
```

---

## Key Features

- **Fluid Liquid Glass Aesthetic**: Translucent frosted panels refracting animated multi-hue orbs with prismatic border rims and cursor-tracked specular glints.
- **Interactive 3D Perspective Tilt**: Smooth `requestAnimationFrame`-interpolated 3D rotation (`±7.5°`) with an instant **3D Tilt** toggle and `prefers-reduced-motion` support.
- **Progress Telemetry & Filtering**: Live remaining/done counters, animated gradient progress bar, segmented **All / Active / Done** tabs, and **Clear Done** action.
- **Persistent Client-Side Storage**: Automatically saves and restores tasks across reloads via `localStorage` without any backend.
- **Responsive Design**: Adapts seamlessly between desktop and mobile viewports (`<= 640px`), stacking the input dock and keeping full-width touch targets.

---

## Project Structure

```text
To-Do-List-Web-app/
├── .github/
│   └── workflows/
│       └── static.yml                  # GitHub Actions workflow deploying site to GitHub Pages
├── docs/
│   ├── demo/
│   │   └── todo-liquid-glass-demo.gif  # Animated walkthrough of 3D tilt, adding, checking & removing tasks
│   └── screenshots/
│       ├── 01-glass-initial.png        # Initial empty liquid glass workspace
│       ├── 02-glass-3d-tilt.png        # 3D tilted workspace with active & completed tasks
│       ├── 03-glass-hover-glow.png     # Task spotlight & coral Remove button hover glow
│       ├── 04-glass-task-removed.png   # Workspace updated after removing a task
│       └── 05-glass-mobile.png         # Mobile viewport capture (390×844)
├── favicon.svg                         # Iridescent liquid-bubble vector favicon
├── favicon.png                         # High-res transparent PNG browser & touch icon
├── index.html                          # Fluid orb backdrop, 3D stage, glass card & controls
├── style.css                           # Liquid glassmorphism, specular rims, animations & responsive rules
├── script.js                           # 3D tilt rAF loop, safe DOM rendering, filters & localStorage
└── README.md                           # Project documentation, live demo & working guide
```

---

## Getting Started

### Live Deployment

- **Live URL**: [https://sagarsen2003.github.io/To-Do-List-Web-app/](https://sagarsen2003.github.io/To-Do-List-Web-app/) (deployed automatically on push to `main` via [static.yml](./.github/workflows/static.yml))

### Prerequisites

- Any modern web browser supporting CSS `backdrop-filter` (Chrome, Edge, Safari, or Firefox)

### Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/Sagarsen2003/To-Do-List-Web-app.git
cd To-Do-List-Web-app

# 2. Option A: Open index.html directly in your browser
#    (or Option B: Serve over a local HTTP server)
python -m http.server 8000
```

Then visit `http://localhost:8000` in your browser (or open `index.html` directly).

---

## Author

**Sagar Sengupta**
- GitHub: [@Sagarsen2003](https://github.com/Sagarsen2003)

*Built with vanilla HTML5, CSS3, and JavaScript.*
