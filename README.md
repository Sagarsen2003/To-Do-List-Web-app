<div align="center">

# 📝 To-Do List Web App

**Lightweight Client-Side Task Manager with Instant DOM Updates, Blank-Input Guard, and Styled Interactive Controls**

Built with vanilla **HTML5**, **CSS3**, and **JavaScript** — allowing users to add tasks, ignore empty/whitespace submissions, hover-preview controls with smooth color transitions, and remove completed items in one click without page reloads.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

Developed by **[Sagar Sengupta](https://github.com/Sagarsen2003)**

</div>

---

## Demo

### Interactive Task Management Walkthrough

> Live browser capture showing typing new tasks, clicking **ADD TASK** to append items dynamically to `#taskList`, previewing the delayed **aquamarine** hover transition, and deleting a specific entry via **REMOVE TASK**.

<div align="center">
  <img src="./docs/demo/todo-demo.gif" alt="To-Do List Web App Walkthrough Demo" width="100%" />
</div>

### Visual Showcase

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Initial Empty State</strong><br />
      <img src="./docs/screenshots/01-initial-state.png" alt="Initial empty To-Do List screen" />
    </td>
    <td width="50%" align="center">
      <strong>Tasks Added</strong><br />
      <img src="./docs/screenshots/02-tasks-added.png" alt="To-Do List populated with three tasks" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Button Hover Transition</strong><br />
      <img src="./docs/screenshots/03-hover-transition.png" alt="Remove Task button hover state in aquamarine" />
    </td>
    <td width="50%" align="center">
      <strong>Task Removed</strong><br />
      <img src="./docs/screenshots/04-task-removed.png" alt="To-Do List after removing the middle task" />
    </td>
  </tr>
</table>

<details>
<summary><strong>View Mobile Responsive Layout (390×844)</strong></summary>
<br />
<div align="center">
  <img src="./docs/screenshots/05-mobile-responsive.png" alt="Mobile responsive layout of To-Do List Web App" width="340" />
</div>
</details>

---

## How It Works

The application runs completely client-side in the browser with no external libraries or backend server. Task creation and deletion manipulate the DOM directly inside [`script.js`](./script.js), targeting `#taskInput` and `#taskList` defined in [`index.html`](./index.html).

### Step-by-Step Working

1. **Task Input & Blank Validation (`addTask()`)**
   - Clicking **ADD TASK** invokes `addTask()` via its inline `onclick="addTask()"` handler.
   - Reads the text value of `#taskInput` and checks `taskInput.value.trim() !== ""` so empty strings or whitespace-only entries are ignored without creating blank list items.
2. **Dynamic DOM Node Creation**
   - When valid text is present, `document.createElement("li")` constructs a new list item.
   - Sets `newTask.innerHTML` to the entered task text alongside an inline `<button onclick="removeTask(this)">remove task</button>` control.
   - Appends the new `<li>` element to `<ul id="taskList">` and clears `#taskInput` (`taskInput.value = ""`) ready for the next task.
3. **Single-Click Task Removal (`removeTask(button)`)**
   - Clicking **REMOVE TASK** passes the clicked `<button>` element reference (`this`) into `removeTask(button)`.
   - Calls `button.parentNode.remove()` to remove that exact parent `<li>` node from `#taskList` without affecting any other tasks.
4. **Styling, Transitions & Responsive Layout (`style.css`)**
   - Renders a centered `antiquewhite` card (`max-width: 800px`) bordered in `brown` over a slate-gray (`rgb(163, 180, 194)`) backdrop.
   - Separates task rows with `2px solid brown` bottom borders (`li:last-child { border-bottom: none; }`).
   - Animates buttons over `0.5s` (`transition-delay: 0.3s`) from `brown` to `aquamarine` on `:hover`, and applies `@media only screen and (max-width:600px)` (`button { margin-left: 100px; }`) on narrow viewports.

### Behavior Summary

| User Action | Condition / Function | DOM Result |
| :--- | :--- | :--- |
| Click **ADD TASK** with text | `taskInput.value.trim() !== ""` in `addTask()` | Appends `<li>` with text + **REMOVE TASK** button; clears `#taskInput` |
| Click **ADD TASK** empty/spaces | `taskInput.value.trim() === ""` | Ignored; `#taskList` stays unchanged |
| Click **REMOVE TASK** on a row | `removeTask(this)` | `button.parentNode.remove()` deletes only that `<li>` |
| Hover over any button | CSS `:hover` (`0.5s`, `0.3s` delay) | Background shifts `brown` → `aquamarine`, text `white` → `brown` |

### Logic Flow

```mermaid
flowchart TD
    A["User types into #taskInput & clicks 'ADD TASK'"] --> B["addTask() checks taskInput.value.trim() !== ''"]
    B -- "Empty / whitespace only" --> C["No DOM change (blank item ignored)"]
    B -- "Non-empty text" --> D["Create <li> with task text + 'REMOVE TASK' button"]
    D --> E["Append <li> to #taskList & clear #taskInput"]
    F["User clicks 'REMOVE TASK' on a row"] --> G["removeTask(this) runs button.parentNode.remove()"]
    G --> H["Target <li> is immediately removed from #taskList"]
```

---

## Key Features

- **Zero-Reload Task Management**: Add and delete tasks instantly in the browser via pure DOM manipulation.
- **Whitespace Guard**: Prevents empty or space-only entries from cluttering `#taskList`.
- **Per-Item Delete Controls**: Every dynamically added `<li>` attaches its own scoped `remove task` button.
- **Smooth Hover Feedback**: Delayed CSS transition shifts buttons from `brown` to `aquamarine` on hover.
- **Clean Divider & Mobile Media Query**: Bottom borders cleanly separate rows while removing the trailing border on `:last-child`, paired with mobile button alignment under `600px`.
- **Zero Dependencies**: Plain HTML, CSS, and JavaScript — opens directly in any modern browser.

---

## Project Structure

```text
To-Do-List-Web-app/
├── docs/
│   ├── demo/
│   │   └── todo-demo.gif               # Animated walkthrough of adding, hovering & removing tasks
│   └── screenshots/
│       ├── 01-initial-state.png        # Initial empty To-Do List interface
│       ├── 02-tasks-added.png          # Populated list with multiple tasks
│       ├── 03-hover-transition.png     # Aquamarine button hover transition state
│       ├── 04-task-removed.png         # List updated after removing a task
│       └── 05-mobile-responsive.png    # Mobile viewport capture (390×844)
├── index.html                          # Page structure, input field, Add Task button & #taskList
├── style.css                           # Card theme, typography, hover transitions & media query
├── script.js                           # addTask() and removeTask() DOM handlers
└── README.md                           # Project documentation, live demo & working guide
```

> **Note:** Tasks are stored in-memory in the current browser DOM session (`#taskList`); refreshing or closing the tab resets the list.

---

## Getting Started

### Prerequisites

- Any modern web browser (Chrome, Edge, Firefox, or Safari)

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
