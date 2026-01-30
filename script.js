// --- State ---
let tasks = JSON.parse(localStorage.getItem('premium_tasks')) || [];
let currentFilter = 'all';

// --- DOM Elements ---
const taskInput = document.getElementById('taskInput');
const searchInput = document.getElementById('searchInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const taskCount = document.getElementById('taskCount');
const clearAllBtn = document.getElementById('clearAllBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
let searchQuery = '';

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    render();
    setupEventListeners();
}

function setupEventListeners() {
    // Add Task
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    // Clear All
    clearAllBtn.addEventListener('click', clearAll);

    // Search
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        render();
    });

    // Filters
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            render();
        });
    });
}

// --- Logic ---

function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    const task = {
        id: Date.now(),
        text,
        completed: false,
        priority: 'medium'
    };

    tasks.unshift(task); // Add to beginning
    save();
    render();
    taskInput.value = '';
    taskInput.focus();
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newText = prompt('Edit task:', task.text);
    if (newText === null) return;

    const trimmedText = newText.trim();
    if (!trimmedText) return;

    task.text = trimmedText;
    save();
    render();
}

function changePriority(id) {
    const priorities = ['low', 'medium', 'high'];
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const currentIndex = priorities.indexOf(task.priority);
    const nextIndex = (currentIndex + 1) % priorities.length;
    task.priority = priorities[nextIndex];

    save();
    render();
}

function toggleTask(id) {
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    save();
    render();
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    save();
    render();
}

function clearAll() {
    if (tasks.length === 0) return;
    if (confirm('Are you sure you want to clear all tasks?')) {
        tasks = [];
        save();
        render();
    }
}

function save() {
    localStorage.setItem('premium_tasks', JSON.stringify(tasks));
}

// --- Rendering ---

function render() {
    const filteredTasks = tasks.filter(t => {
        const matchesFilter =
            currentFilter === 'all' ||
            (currentFilter === 'active' && !t.completed) ||
            (currentFilter === 'completed' && t.completed);

        const matchesSearch = t.text.toLowerCase().includes(searchQuery);

        return matchesFilter && matchesSearch;
    });

    // Handle Empty State
    if (filteredTasks.length === 0) {
        taskList.innerHTML = '';
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        renderList(filteredTasks);
    }

    updateStats();
}

function renderList(filteredTasks) {
    taskList.innerHTML = filteredTasks.map(task => `
        <li class="task-item" data-id="${task.id}">
            <div class="custom-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask(${task.id})">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </div>
            <div class="task-content">
                <span class="task-text ${task.completed ? 'completed' : ''}" onclick="toggleTask(${task.id})">
                    ${escapeHTML(task.text)}
                </span>
                <div class="task-meta">
                    <span class="priority-badge priority-${task.priority}" onclick="changePriority(${task.id})">
                        ${task.priority}
                    </span>
                </div>
            </div>
            <div class="task-actions">
                <button class="action-btn edit-btn" onclick="editTask(${task.id})" title="Edit Task">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="action-btn delete-btn" onclick="deleteTask(${task.id})" title="Delete Task">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
            </div>
        </li>
    `).join('');
}

function updateStats() {
    const activeCount = tasks.filter(t => !t.completed).length;
    taskCount.textContent = `${activeCount} task${activeCount === 1 ? '' : 's'} left`;
}

function escapeHTML(str) {
    const p = document.createElement('p');
    p.textContent = str;
    return p.innerHTML;
}
