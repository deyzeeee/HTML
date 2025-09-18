document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const dateInput = document.getElementById('date-input');
    const todoList = document.getElementById('todo-list');
    const noTaskMsg = document.getElementById('no-task-msg');
    const deleteAllBtn = document.getElementById('delete-all-btn');
    const filterBtn = document.getElementById('filter-btn');

    // Load tasks from localStorage or initialize an empty array
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let isFiltered = false;

    // Render tasks on page load
    renderTasks();

    // --- Event Listeners ---

    // Form submission to add a new task
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const taskText = todoInput.value.trim();
        const dueDate = dateInput.value;

        // Validation
        if (taskText === '') {
            alert('Please enter a task.');
            return;
        }
        if (dueDate === '') {
            alert('Please select a due date.');
            return;
        }

        addTask(taskText, dueDate);
        todoInput.value = '';
        dateInput.value = '';
        todoInput.focus();
    });

    // Listener for actions on the task list (delete, toggle complete)
    todoList.addEventListener('click', (e) => {
        const target = e.target;
        const parentLi = target.closest('.todo-item');
        if (!parentLi) return;
        
        const taskId = Number(parentLi.dataset.id);

        // Toggle complete status
        if (target.classList.contains('status-btn')) {
            toggleTaskComplete(taskId);
        }

        // Delete a single task
        if (target.classList.contains('delete-item-btn')) {
            deleteTask(taskId);
        }
    });

    // Delete all tasks
    deleteAllBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all tasks?')) {
            tasks = [];
            saveAndRender();
        }
    });
    
    // Filter tasks
    filterBtn.addEventListener('click', () => {
        isFiltered = !isFiltered;
        filterBtn.textContent = isFiltered ? 'Show All' : 'Filter Completed';
        filterBtn.classList.toggle('active', isFiltered);
        renderTasks();
    });

    // --- Functions ---

    /**
     * Adds a new task to the tasks array
     * @param {string} text - The task description
     * @param {string} date - The due date
     */
    function addTask(text, date) {
        const newTask = {
            id: Date.now(),
            text: text,
            dueDate: date,
            completed: false,
        };
        tasks.push(newTask);
        saveAndRender();
    }

    /**
     * Toggles the completed status of a task
     * @param {number} id - The ID of the task to toggle
     */
    function toggleTaskComplete(id) {
        tasks = tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveAndRender();
    }

    /**
     * Deletes a task from the array
     * @param {number} id - The ID of the task to delete
     */
    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveAndRender();
    }
    
    /**
     * Renders the tasks to the DOM
     */
    function renderTasks() {
        todoList.innerHTML = ''; // Clear the current list

        const tasksToRender = isFiltered ? tasks.filter(task => !task.completed) : tasks;
        
        // Show/hide the "No task found" message
        if (tasksToRender.length === 0) {
            noTaskMsg.style.display = 'block';
        } else {
            noTaskMsg.style.display = 'none';
        }

        tasksToRender.forEach(task => {
            const li = document.createElement('li');
            li.className = `todo-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;

            const formattedDate = new Date(task.dueDate).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });

            li.innerHTML = `
                <span class="task-text">${task.text}</span>
                <span class="task-date">${formattedDate}</span>
                <div class="task-status">
                    <button class="status-btn ${task.completed ? 'incomplete' : 'complete'}">
                        ${task.completed ? '⟲' : '✓'}
                    </button>
                </div>
                <div class="task-actions">
                    <button class="delete-item-btn">🗑️</button>
                </div>
            `;
            todoList.appendChild(li);
        });
    }

    /**
     * Saves tasks to localStorage and re-renders the list
     */
    function saveAndRender() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    }
});