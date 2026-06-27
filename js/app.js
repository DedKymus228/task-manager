let tasks = loadFromStorage();
let currentFilter = 'all';

const taskInput    = document.getElementById('task-input');
const addBtn       = document.getElementById('add-btn');
const taskList     = document.getElementById('task-list');
const emptyState   = document.getElementById('empty-state');
const clearDoneBtn = document.getElementById('clear-done');
const filterBtns   = document.querySelectorAll('.filter-btn');

const statTotal     = document.getElementById('stat-total');
const statDone      = document.getElementById('stat-done');
const statLeft      = document.getElementById('stat-left');
const progressFill  = document.getElementById('progress-fill');
const progressLabel = document.getElementById('progress-label');

function loadFromStorage() {
  const saved = localStorage.getItem('tasks');
  return saved ? JSON.parse(saved) : [];
}

function saveToStorage() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  const newTask = {
    id: Date.now(),
    text: trimmed,
    done: false,
  };

  tasks.unshift(newTask);
  saveToStorage();
  render();

  taskInput.value = '';
  taskInput.focus();
}

function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, done: !task.done } : task
  );
  saveToStorage();
  render();
}

function deleteTask(id) {
  const item = document.querySelector(`[data-id="${id}"]`);
  if (item) {
    item.classList.add('removing');
    setTimeout(() => {
      tasks = tasks.filter(task => task.id !== id);
      saveToStorage();
      render();
    }, 250);
  }
}

function clearDone() {
  tasks = tasks.filter(task => !task.done);
  saveToStorage();
  render();
}

function getFilteredTasks(filter) {
  switch (filter) {
    case 'active': return tasks.filter(t => !t.done);
    case 'done':   return tasks.filter(t =>  t.done);
    default:       return tasks;
  }
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-item${task.done ? ' done' : ''}`;
  li.dataset.id = task.id;

  li.innerHTML = `
    <button class="task-check">${task.done ? '✓' : ''}</button>
    <span class="task-text">${escapeHtml(task.text)}</span>
    <button class="task-delete">✕</button>
  `;

  li.querySelector('.task-check').addEventListener('click', () => toggleTask(task.id));
  li.querySelector('.task-delete').addEventListener('click', () => deleteTask(task.id));

  return li;
}

function updateStats() {
  const total = tasks.length;
  const done  = tasks.filter(t => t.done).length;
  const left  = total - done;
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0;

  statTotal.textContent     = total;
  statDone.textContent      = done;
  statLeft.textContent      = left;
  progressFill.style.width  = `${pct}%`;
  progressLabel.textContent = `${pct}%`;
}

function render() {
  const filtered = getFilteredTasks(currentFilter);

  taskList.innerHTML = '';
  filtered.forEach(task => taskList.appendChild(createTaskElement(task)));

  emptyState.classList.toggle('show', filtered.length === 0);
  updateStats();
}

addBtn.addEventListener('click', () => addTask(taskInput.value));

taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask(taskInput.value);
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

clearDoneBtn.addEventListener('click', clearDone);

render();
