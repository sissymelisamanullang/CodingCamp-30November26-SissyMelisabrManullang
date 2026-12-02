const clockDisplay = document.getElementById('clock-display');
const dateDisplay = document.getElementById('date-display');
const greetingText = document.getElementById('greeting-text');
const userNameInput = document.getElementById('user-name-input');
const saveNameBtn = document.getElementById('save-name-btn');

let savedName = localStorage.getItem('dashboard_username') || '';
userNameInput.value = savedName;

function updateClockAndGreeting() {
  const now = new Date();

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  clockDisplay.textContent = `${hours}:${minutes}:${seconds}`;

  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  dateDisplay.textContent = now.toLocaleDateString('en-US', options);

  const hour = now.getHours();
  let timeGreeting = 'Good Evening';
  if (hour < 12) timeGreeting = 'Good Morning';
  else if (hour < 18) timeGreeting = 'Good Afternoon';

  greetingText.textContent = savedName ? `${timeGreeting}, ${savedName}!` : `${timeGreeting}!`;
}

saveNameBtn.addEventListener('click', () => {
  savedName = userNameInput.value.trim();
  localStorage.setItem('dashboard_username', savedName);
  updateClockAndGreeting();
});

setInterval(updateClockAndGreeting, 1000);
updateClockAndGreeting();

const timerDisplay = document.getElementById('timer-display');
const startTimerBtn = document.getElementById('start-timer-btn');
const pauseTimerBtn = document.getElementById('pause-timer-btn');
const resetTimerBtn = document.getElementById('reset-timer-btn');
const modeButtons = document.querySelectorAll('.mode-btn');

let defaultMinutes = 25;
let timeLeft = defaultMinutes * 60;
let timerInterval = null;

function renderTimer() {
  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');
  timerDisplay.textContent = `${mins}:${secs}`;
}

function startTimer() {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      renderTimer();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      alert("Time's up! Great focus session.");
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  pauseTimer();
  timeLeft = defaultMinutes * 60;
  renderTimer();
}

modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    modeButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    defaultMinutes = parseInt(btn.dataset.minutes, 10);
    resetTimer();
  });
});

startTimerBtn.addEventListener('click', startTimer);
pauseTimerBtn.addEventListener('click', pauseTimer);
resetTimerBtn.addEventListener('click', resetTimer);
renderTimer();

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const taskCounter = document.getElementById('task-counter');
const filterButtons = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed-btn');

let tasks = JSON.parse(localStorage.getItem('dashboard_tasks')) || [];
let currentFilter = 'all';

function saveTasks() {
  localStorage.setItem('dashboard_tasks', JSON.stringify(tasks));
}

function renderTasks() {
  todoList.innerHTML = '';

  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  filteredTasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = `todo-item ${task.completed ? 'completed' : ''}`;

    const leftDiv = document.createElement('div');
    leftDiv.className = 'todo-left';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleTask(task.id));

    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = task.text;

    leftDiv.appendChild(checkbox);
    leftDiv.appendChild(span);

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => editTask(task.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(leftDiv);
    li.appendChild(actionsDiv);
    todoList.appendChild(li);
  });

  const completedCount = tasks.filter((t) => t.completed).length;
  taskCounter.textContent = `${completedCount} / ${tasks.length} Done`;
}

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  tasks.push({
    id: Date.now(),
    text,
    completed: false,
  });

  todoInput.value = '';
  saveTasks();
  renderTasks();
});

function toggleTask(id) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
  saveTasks();
  renderTasks();
}

function editTask(id) {
  const target = tasks.find((t) => t.id === id);
  if (!target) return;
  const updatedText = prompt('Edit your task:', target.text);
  if (updatedText !== null && updatedText.trim() !== '') {
    target.text = updatedText.trim();
    saveTasks();
    renderTasks();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

clearCompletedBtn.addEventListener('click', () => {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  renderTasks();
});

renderTasks();

const linkForm = document.getElementById('link-form');
const linkTitleInput = document.getElementById('link-title');
const linkUrlInput = document.getElementById('link-url');
const linksContainer = document.getElementById('links-container');

let quickLinks = JSON.parse(localStorage.getItem('dashboard_links')) || [
  { id: 1, title: 'GitHub', url: 'https://github.com' },
  { id: 2, title: 'RevoU', url: 'https://revou.co' }
];

function saveLinks() {
  localStorage.setItem('dashboard_links', JSON.stringify(quickLinks));
}

function renderLinks() {
  linksContainer.innerHTML = '';
  quickLinks.forEach((link) => {
    const chip = document.createElement('div');
    chip.className = 'link-chip';

    const anchor = document.createElement('a');
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = link.title;

    const delBtn = document.createElement('button');
    delBtn.className = 'delete-chip';
    delBtn.innerHTML = '&times;';
    delBtn.title = 'Remove link';
    delBtn.addEventListener('click', () => {
      quickLinks = quickLinks.filter((l) => l.id !== link.id);
      saveLinks();
      renderLinks();
    });

    chip.appendChild(anchor);
    chip.appendChild(delBtn);
    linksContainer.appendChild(chip);
  });
}

linkForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = linkTitleInput.value.trim();
  const url = linkUrlInput.value.trim();
  if (!title || !url) return;

  quickLinks.push({
    id: Date.now(),
    title,
    url
  });

  linkTitleInput.value = '';
  linkUrlInput.value = '';
  saveLinks();
  renderLinks();
});

renderLinks();