class TodoApp {
    constructor() {
        this.todos = this.loadTodos();
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        
        this.setupEventListeners();
        this.render();
    }

    setupEventListeners() {
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTodo();
            }
        });
    }

    addTodo() {
        const text = this.todoInput.value.trim();
        
        if (text === '') {
            alert('Please enter a todo!');
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toLocaleString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.render();
        this.todoInput.value = '';
        this.todoInput.focus();
    }

    deleteTodo(id) {
        if (confirm('Are you sure you want to delete this todo?')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.render();
        }
    }

    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;

        const todoItem = document.querySelector(`[data-id="${id}"]`);
        const isEditMode = todoItem.classList.contains('edit-mode');

        if (!isEditMode) {
            // Enter edit mode
            todoItem.classList.add('edit-mode');
            const editInput = todoItem.querySelector('.edit-input');
            editInput.value = todo.text;
            editInput.focus();
            editInput.select();
            
            const editBtn = todoItem.querySelector('.edit-btn');
            editBtn.textContent = 'Save';
        } else {
            // Save edit
            const editInput = todoItem.querySelector('.edit-input');
            const newText = editInput.value.trim();

            if (newText === '') {
                alert('Todo cannot be empty!');
                return;
            }

            if (newText !== todo.text) {
                todo.text = newText;
                this.saveTodos();
            }

            todoItem.classList.remove('edit-mode');
            this.render();
            this.todoInput.focus();
        }
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    render() {
        this.todoList.innerHTML = '';

        if (this.todos.length === 0) {
            this.todoList.innerHTML = '<li class="empty-message">No todos yet. Add one to get started!</li>';
            this.updateStats();
            return;
        }

        this.todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.setAttribute('data-id', todo.id);

            li.innerHTML = `
                <div class="todo-content">
                    <input 
                        type="checkbox" 
                        class="todo-checkbox" 
                        ${todo.completed ? 'checked' : ''}
                        data-id="${todo.id}"
                    >
                    <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                    <input 
                        type="text" 
                        class="edit-input" 
                        value="${this.escapeHtml(todo.text)}"
                    >
                </div>
                <div class="todo-actions">
                    <button class="edit-btn" data-id="${todo.id}">Edit</button>
                    <button class="delete-btn" data-id="${todo.id}">Delete</button>
                </div>
            `;

            // Add event listeners
            const checkbox = li.querySelector('.todo-checkbox');
            checkbox.addEventListener('change', () => this.toggleTodo(todo.id));

            const editBtn = li.querySelector('.edit-btn');
            editBtn.addEventListener('click', () => this.editTodo(todo.id));

            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));

            const editInput = li.querySelector('.edit-input');
            editInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.editTodo(todo.id);
                } else if (e.key === 'Escape') {
                    li.classList.remove('edit-mode');
                    this.render();
                }
            });

            this.todoList.appendChild(li);
        });

        this.updateStats();
    }

    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;

        document.getElementById('totalTodos').textContent = `Total: ${total}`;
        document.getElementById('completedTodos').textContent = `Completed: ${completed}`;
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    loadTodos() {
        const saved = localStorage.getItem('todos');
        return saved ? JSON.parse(saved) : [];
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
