let tasks = JSON.parse(localStorage.getItem('myTasks')) || [];
let currentFilter = 'all';
let searchQuery = '';


const todoList = document.getElementById('todoList');
const addInput = document.getElementById('addInput');
const addButton = document.getElementById('addButton');
const searchInput = document.getElementById('searchInput');
const filterSelect = document.getElementById('filterSelect');
const todoTotal = document.getElementById('todoTotal');

function render() {
    localStorage.setItem('myTasks', JSON.stringify(tasks));

    
    const filteredTasks = tasks.filter(task => {
        const matchesFilter = 
            currentFilter === 'all' ? true :
            currentFilter === 'active' ? !task.completed :
            task.completed;
        const matchesSearch = task.text.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    if (filteredTasks.length === 0) {
        todoList.innerHTML = `<li class="info">${tasks.length ? 'No matches found' : 'Empty... add your first task'}</li>`;
    } else {
        todoList.innerHTML = filteredTasks.map(task => `
            <li class="todo-item ${task.completed ? 'todo-item--completed' : ''}" data-id="${task.id}">
                <div class="todo-item-left">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} class="toggle-check">
                    <div class="todo-item-text">
                        <span class="todo-item-title">${task.text}</span>
                        <span class="todo-item-meta">${task.time}</span>
                    </div>
                </div>
                <div class="todo-item-buttons">
                    <button class="edit-btn">✎</button>
                    <button class="delete-btn">×</button>
                </div>
            </li>
        `).join('');
    }

    const activeCount = tasks.filter(t => !t.completed).length;
    todoTotal.textContent = `Total: ${tasks.length} • Active: ${activeCount} • Completed: ${tasks.length - activeCount}`;
}


addButton.addEventListener('click', () => {
    const text = addInput.value.trim();
    if (text) {
        tasks.push({ id: Date.now(), text, completed: false, time: new Date().toLocaleString() });
        addInput.value = '';
        render();
    }
});


searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    render();
});

filterSelect.addEventListener('change', (e) => {
    currentFilter = e.target.value;
    render();
});

todoList.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    const id = Number(li.dataset.id);

    if (e.target.classList.contains('delete-btn')) {
        tasks = tasks.filter(t => t.id !== id);
    } 
    else if (e.target.classList.contains('edit-btn')) {
        const task = tasks.find(t => t.id === id);
        const newText = prompt("Tahrirlash:", task.text);
        if (newText !== null && newText.trim() !== "") {
            task.text = newText.trim();
        }
    } 
    else {
        tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    }
    render();
});

document.getElementById('setAllCompleted').addEventListener('click', () => {
    tasks = tasks.map(t => ({ ...t, completed: true }));
    render();
});

document.getElementById('setAllActive').addEventListener('click', () => {
    tasks = tasks.map(t => ({ ...t, completed: false }));
    render();
});

document.getElementById('clearCompleted').addEventListener('click', () => {
    tasks = tasks.filter(t => !t.completed);
    render();
});

document.getElementById('clearAll').addEventListener('click', () => {
    if (confirm("Hammasini o'chirish?")) {
        tasks = [];
        render();
    }
});


document.getElementById('themeSelect').addEventListener('change', (e) => {
    document.getElementById('todoCard').className = `todo-card theme-${e.target.value}`;
});


render();