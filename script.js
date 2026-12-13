const STORAGE_KEY = "liquid_glass_todo_tasks_v1";
const MAX_TILT_DEG = 7.5;
const SVG_NS = "http://www.w3.org/2000/svg";

const sceneEl = document.getElementById("scene");
const glassCardEl = document.getElementById("glassCard");
const taskFormEl = document.getElementById("taskForm");
const inputShellEl = document.getElementById("inputShell");
const taskInputEl = document.getElementById("taskInput");
const taskListEl = document.getElementById("taskList");
const emptyStateEl = document.getElementById("emptyState");
const emptyTitleEl = document.getElementById("emptyTitle");
const emptyCopyEl = document.getElementById("emptyCopy");
const remainingCountEl = document.getElementById("remainingCount");
const completedCountEl = document.getElementById("completedCount");
const progressFillEl = document.getElementById("progressFill");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const tiltToggleBtn = document.getElementById("tiltToggle");
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));

let tasks = loadTasks();
let currentFilter = "all";
let tiltEnabled = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Load persisted tasks safely from localStorage.
 * @returns {Array<{id: string, text: string, completed: boolean}>}
 */
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.text === "string" &&
        typeof item.completed === "boolean"
    );
  } catch {
    return [];
  }
}

/**
 * Save current task array to localStorage.
 */
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

/**
 * Create a lightweight inline SVG icon without innerHTML.
 * @param {string[]} paths
 * @returns {SVGSVGElement}
 */
function createSvgIcon(paths) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
  }
  return svg;
}

/**
 * Build a single interactive glass task item DOM node.
 * @param {{id: string, text: string, completed: boolean}} task
 * @returns {HTMLLIElement}
 */
function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = "task-item" + (task.completed ? " is-completed" : "");
  li.dataset.id = task.id;

  const mainLabel = document.createElement("div");
  mainLabel.className = "task-main";

  const checkBtn = document.createElement("button");
  checkBtn.type = "button";
  checkBtn.className = "task-check";
  checkBtn.setAttribute(
    "aria-label",
    task.completed ? `Mark "${task.text}" as active` : `Mark "${task.text}" as done`
  );
  checkBtn.appendChild(createSvgIcon(["M5 13l4 4L19 7"]));

  const textSpan = document.createElement("span");
  textSpan.className = "task-text";
  textSpan.textContent = task.text;

  const toggleHandler = () => toggleTask(task.id);
  checkBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleHandler();
  });
  textSpan.addEventListener("click", toggleHandler);

  mainLabel.appendChild(checkBtn);
  mainLabel.appendChild(textSpan);

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn-remove";
  removeBtn.setAttribute("aria-label", `Remove "${task.text}"`);
  removeBtn.appendChild(createSvgIcon(["M18 6L6 18", "M6 6l12 12"]));

  const removeText = document.createElement("span");
  removeText.textContent = "Remove";
  removeBtn.appendChild(removeText);

  removeBtn.addEventListener("click", () => removeTask(removeBtn));

  li.addEventListener("pointermove", (e) => {
    const rect = li.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    li.style.setProperty("--item-mx", `${xPct.toFixed(1)}%`);
    li.style.setProperty("--item-my", `${yPct.toFixed(1)}%`);
  });

  li.appendChild(mainLabel);
  li.appendChild(removeBtn);
  return li;
}

/**
 * Update counters, progress bar, and contextual empty state.
 */
function updateTelemetry(visibleCount) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const remaining = total - completed;
  const ratio = total === 0 ? 0 : Math.round((completed / total) * 100);

  remainingCountEl.textContent = `${remaining} left`;
  completedCountEl.textContent = `${completed} done`;
  progressFillEl.style.width = `${ratio}%`;
  clearCompletedBtn.hidden = completed === 0;

  if (visibleCount > 0) {
    emptyStateEl.hidden = true;
    return;
  }

  emptyStateEl.hidden = false;
  if (total === 0) {
    emptyTitleEl.textContent = "Your glass workspace is clear";
    emptyCopyEl.textContent = "Type a task above and press Enter or click Add Task.";
  } else if (currentFilter === "active") {
    emptyTitleEl.textContent = "All caught up";
    emptyCopyEl.textContent = "No active tasks remaining right now.";
  } else {
    emptyTitleEl.textContent = "No completed tasks yet";
    emptyCopyEl.textContent = "Check off a task to track your progress here.";
  }
}

/**
 * Render filtered tasks into #taskList.
 */
function renderTasks() {
  const filtered = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  taskListEl.textContent = "";
  const fragment = document.createDocumentFragment();
  for (const task of filtered) {
    fragment.appendChild(createTaskElement(task));
  }
  taskListEl.appendChild(fragment);
  updateTelemetry(filtered.length);
}

/**
 * Trigger shake feedback when blank input is submitted.
 */
function showInvalidInputFeedback() {
  inputShellEl.classList.remove("is-invalid");
  // Force reflow so rapid repeated clicks replay the animation
  void inputShellEl.offsetWidth;
  inputShellEl.classList.add("is-invalid");
  taskInputEl.focus();
}

/**
 * Add a new trimmed task from #taskInput.
 */
function addTask() {
  const text = taskInputEl.value.trim();
  if (!text) {
    showInvalidInputFeedback();
    return;
  }

  inputShellEl.classList.remove("is-invalid");

  const newTask = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text,
    completed: false,
  };

  tasks.unshift(newTask);
  saveTasks();
  taskInputEl.value = "";

  // Switch back to All if user adds a task while viewing Done
  if (currentFilter === "completed") {
    setFilter("all");
  } else {
    renderTasks();
  }
}

/**
 * Toggle completed state of a task by id.
 * @param {string} id
 */
function toggleTask(id) {
  const target = tasks.find((t) => t.id === id);
  if (!target) return;
  target.completed = !target.completed;
  saveTasks();
  renderTasks();
}

/**
 * Remove a task smoothly from the DOM and state.
 * Supports passing either the remove button element or a task id.
 * @param {HTMLElement|string} target
 */
function removeTask(target) {
  const li =
    typeof target === "string"
      ? Array.from(taskListEl.children).find((el) => el.dataset.id === target)
      : target.closest("li");
  const id = typeof target === "string" ? target : li?.dataset.id;

  if (!id) return;

  const finalizeRemoval = () => {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderTasks();
  };

  if (li && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    li.classList.add("is-removing");
    setTimeout(finalizeRemoval, 210);
  } else {
    finalizeRemoval();
  }
}

/**
 * Switch active list filter and update segmented pill state.
 * @param {"all"|"active"|"completed"} filter
 */
function setFilter(filter) {
  currentFilter = filter;
  for (const btn of filterButtons) {
    const active = btn.dataset.filter === filter;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  }
  renderTasks();
}

/* =========================================================
   Fluid 3D Interactive Tilt & Specular Engine
   ========================================================= */

let targetRx = 0;
let targetRy = 0;
let currentRx = 0;
let currentRy = 0;
let rafId = null;

function animateTilt() {
  currentRx += (targetRx - currentRx) * 0.14;
  currentRy += (targetRy - currentRy) * 0.14;

  glassCardEl.style.setProperty("--rx", `${currentRx.toFixed(3)}deg`);
  glassCardEl.style.setProperty("--ry", `${currentRy.toFixed(3)}deg`);

  const done =
    Math.abs(targetRx - currentRx) < 0.01 && Math.abs(targetRy - currentRy) < 0.01;

  if (!done) {
    rafId = requestAnimationFrame(animateTilt);
  } else {
    currentRx = targetRx;
    currentRy = targetRy;
    glassCardEl.style.setProperty("--rx", `${currentRx}deg`);
    glassCardEl.style.setProperty("--ry", `${currentRy}deg`);
    rafId = null;
  }
}

function scheduleTiltLoop() {
  if (rafId === null) {
    rafId = requestAnimationFrame(animateTilt);
  }
}

function syncTiltToggleUI() {
  tiltToggleBtn.setAttribute("aria-pressed", String(tiltEnabled));
  if (!tiltEnabled) {
    targetRx = 0;
    targetRy = 0;
    glassCardEl.classList.add("is-resting");
    scheduleTiltLoop();
  }
}

window.addEventListener("pointermove", (e) => {
  document.documentElement.style.setProperty("--cx", `${e.clientX}px`);
  document.documentElement.style.setProperty("--cy", `${e.clientY}px`);

  const rect = glassCardEl.getBoundingClientRect();
  const relX = ((e.clientX - rect.left) / rect.width) * 100;
  const relY = ((e.clientY - rect.top) / rect.height) * 100;
  glassCardEl.style.setProperty("--mx", `${Math.max(-20, Math.min(120, relX)).toFixed(1)}%`);
  glassCardEl.style.setProperty("--my", `${Math.max(-20, Math.min(120, relY)).toFixed(1)}%`);

  if (!tiltEnabled) return;

  glassCardEl.classList.remove("is-resting");
  const normX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
  const normY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

  const clampedX = Math.max(-1.15, Math.min(1.15, normX));
  const clampedY = Math.max(-1.15, Math.min(1.15, normY));

  targetRy = clampedX * MAX_TILT_DEG;
  targetRx = -clampedY * MAX_TILT_DEG;
  scheduleTiltLoop();
});

document.documentElement.addEventListener("mouseleave", () => {
  targetRx = 0;
  targetRy = 0;
  glassCardEl.classList.add("is-resting");
  scheduleTiltLoop();
});

tiltToggleBtn.addEventListener("click", () => {
  tiltEnabled = !tiltEnabled;
  syncTiltToggleUI();
});

taskFormEl.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask();
});

taskInputEl.addEventListener("input", () => {
  if (taskInputEl.value.trim()) {
    inputShellEl.classList.remove("is-invalid");
  }
});

for (const btn of filterButtons) {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
}

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  renderTasks();
});

// Initialize UI on load
syncTiltToggleUI();
renderTasks();
