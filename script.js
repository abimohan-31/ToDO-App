
// State
let todos = [];
let currentFilter = 'all';

// DOM Elements
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const itemsLeft = document.getElementById('itemsLeft');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const emptyState = document.getElementById('emptyState');
const dateDisplay = document.getElementById('dateDisplay');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  loadTodos();
  render();
  renderDate();
});

function renderDate() {
  const options = { weekday: 'long', month: 'long', day: 'numeric' };
  const today = new Date();
  dateDisplay.textContent = today.toLocaleDateString('en-US', options);
}

// Event Listeners
addTaskBtn.addEventListener('click', handleAddTask);
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') handleAddTask();
});
clearCompletedBtn.addEventListener('click', clearCompleted);
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    setFilter(btn.dataset.filter);
  });
});

// Core Functions
function handleAddTask() {
  const text = taskInput.value.trim();
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (!text) return;

  const newTodo = {
    id: Date.now(),
    text: text,
    id: Date.now(),
    text: text,
    time: time,
    completed: false
  };

  todos.unshift(newTodo); // Add to top
  taskInput.value = '';
  saveTodos();
  render();
}

function toggleTodo(id) {
  todos = todos.map(todo =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  render();
}

function deleteTodo(id) {
  todos = todos.filter(todo => todo.id !== id);
  saveTodos();
  render();
}

function clearCompleted() {
  todos = todos.filter(todo => !todo.completed);
  saveTodos();
  render();
}

function setFilter(filter) {
  currentFilter = filter;

  // Update active button state
  filterBtns.forEach(btn => {
    if (btn.dataset.filter === filter) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  render();
}

function loadTodos() {
  const stored = localStorage.getItem('todos');
  if (stored) {
    try {
      todos = JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse todos', e);
      todos = [];
    }
  }
}

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

// Rendering
function render() {
  // Filter todos
  let filteredTodos = todos;
  if (currentFilter === 'active') {
    filteredTodos = todos.filter(t => !t.completed);
  } else if (currentFilter === 'completed') {
    filteredTodos = todos.filter(t => t.completed);
  }

  // Toggle empty state
  if (filteredTodos.length === 0) {
    taskList.innerHTML = '';
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    taskList.innerHTML = '';

    filteredTodos.forEach(todo => {
      const li = document.createElement('li');
      li.className = `task-item ${todo.completed ? 'completed' : ''}`;

      // Checkbox Structure
      const label = document.createElement('label');
      label.className = 'task-checkbox-label';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-checkbox';
      checkbox.checked = todo.completed;
      checkbox.addEventListener('change', () => toggleTodo(todo.id));

      const checkmark = document.createElement('span');
      checkmark.className = 'custom-checkmark';

      label.appendChild(checkbox);
      label.appendChild(checkmark);

      // Text Container
      const textContainer = document.createElement('div');
      textContainer.className = 'text-container';

      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = todo.text;

      textContainer.appendChild(span);

      if (todo.time) {
        const timeSpan = document.createElement('span');
        timeSpan.className = 'task-time';
        timeSpan.textContent = todo.time;
        textContainer.appendChild(timeSpan);
      }

      // Delete Button
      const delBtn = document.createElement('button');
      delBtn.className = 'delete-btn';
      delBtn.textContent = '🗑'; // Trash icon (U+1F5D1)
      delBtn.title = 'Delete task';
      delBtn.ariaLabel = 'Delete task';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent toggling
        deleteTodo(todo.id);
      });

      li.appendChild(label);
      li.appendChild(textContainer);
      li.appendChild(delBtn);

      taskList.appendChild(li);
    });
  }

  // Update counts
  const activeCount = todos.filter(t => !t.completed).length;
  itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
}
