// Inisialisasi aplikasi
document.addEventListener('DOMContentLoaded', function() {
    // Inisialisasi lucide icons
    lucide.createIcons();
    
    // Inisialisasi data to-do dari localStorage
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';
    
    // Elemen DOM
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const dateInput = document.getElementById('date-input');
    const statusInput = document.getElementById('status-input');
    const todoList = document.getElementById('todo-list');
    const todoCount = document.getElementById('todo-count');
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    // Set tanggal input ke hari ini
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    dateInput.min = today;
    
    // Render todos pertama kali
    renderTodos();
    
    // Event Listener untuk form submit
    todoForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const title = todoInput.value.trim();
        const date = dateInput.value;
        const status = statusInput.value;
        
        if (title === '') {
            alert('Judul tugas tidak boleh kosong!');
            return;
        }
        
        // Tambahkan todo baru
        addTodo(title, date, status);
        
        // Reset form
        todoInput.value = '';
        dateInput.value = today;
        statusInput.value = 'pending';
        todoInput.focus();
    });
    
    // Event Listener untuk filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Hapus active class dari semua tombol
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Tambah active class ke tombol yang diklik
            this.classList.add('active');
            
            // Update filter yang aktif
            currentFilter = this.getAttribute('data-filter');
            
            // Render ulang todos berdasarkan filter
            renderTodos();
        });
    });
    
    // Fungsi untuk menambahkan todo baru
    function addTodo(title, date, status) {
        const newTodo = {
            id: Date.now(),
            title: title,
            date: date,
            status: status,
            createdAt: new Date().toISOString()
        };
        
        todos.push(newTodo);
        saveTodos();
        renderTodos();
    }
    
    // Fungsi untuk menghapus todo
    function deleteTodo(id) {
        if (confirm('Apakah Anda yakin ingin menghapus tugas ini?')) {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
        }
    }
    
    // Fungsi untuk toggle status (pending/completed)
    function toggleTodoStatus(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { 
                    ...todo, 
                    status: todo.status === 'pending' ? 'completed' : 'pending' 
                };
            }
            return todo;
        });
        
        saveTodos();
        renderTodos();
    }
    
    // Fungsi untuk edit todo
    function editTodo(id) {
        const todo = todos.find(t => t.id === id);
        const newTitle = prompt('Edit tugas:', todo.title);
        
        if (newTitle !== null && newTitle.trim() !== '') {
            todo.title = newTitle.trim();
            saveTodos();
            renderTodos();
        }
    }
    
    // Fungsi untuk mengubah status secara langsung
    function changeTodoStatus(id, newStatus) {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.status = newStatus;
            saveTodos();
            renderTodos();
        }
    }
    
    // Fungsi untuk menyimpan todos ke localStorage
    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }
    
    // Fungsi untuk render todos berdasarkan filter
    function renderTodos() {
        // Filter todos berdasarkan filter yang aktif
        let filteredTodos = todos;
        
        if (currentFilter === 'pending') {
            filteredTodos = todos.filter(todo => todo.status === 'pending');
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(todo => todo.status === 'completed');
        }
        
        // Update todo count
        const totalTodos = todos.length;
        const pendingTodos = todos.filter(todo => todo.status === 'pending').length;
        const completedTodos = todos.filter(todo => todo.status === 'completed').length;
        
        let countText = `${filteredTodos.length} tugas ditemukan`;
        if (currentFilter === 'all') {
            countText += ` (${pendingTodos} pending, ${completedTodos} completed)`;
        }
        
        todoCount.textContent = countText;
        
        // Clear todo list
        todoList.innerHTML = '';
        
        // Jika tidak ada todo, tampilkan pesan kosong
        if (filteredTodos.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.innerHTML = `
                <i data-lucide="clipboard-list"></i>
                <h3>Tidak ada tugas yang ditemukan</h3>
                <p>${currentFilter === 'all' ? 'Mulai dengan menambahkan tugas baru di atas!' : 
                  currentFilter === 'pending' ? 'Semua tugas sudah selesai!' : 
                  'Belum ada tugas yang selesai!'}</p>
            `;
            todoList.appendChild(emptyState);
            lucide.createIcons();
            return;
        }
        
        // Urutkan todos: pending dulu, lalu completed
        filteredTodos.sort((a, b) => {
            if (a.status === b.status) {
                return new Date(a.date) - new Date(b.date);
            }
            return a.status === 'pending' ? -1 : 1;
        });
        
        // Render setiap todo
        filteredTodos.forEach(todo => {
            const todoItem = document.createElement('li');
            todoItem.className = `todo-item ${todo.status === 'completed' ? 'completed' : ''}`;
            
            // Format tanggal
            const formattedDate = new Date(todo.date).toLocaleDateString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            
            // Tentukan ikon berdasarkan status
            const statusIcon = todo.status === 'pending' ? 'clock' : 'check-circle';
            const statusText = todo.status === 'pending' ? 'Pending' : 'Completed';
            const statusClass = todo.status === 'pending' ? 'status-pending' : 'status-completed';
            
            todoItem.innerHTML = `
                <div class="todo-content">
                    <div class="todo-header">
                        <div class="todo-title ${todo.status === 'completed' ? 'completed' : ''}">${todo.title}</div>
                        <span class="status-tag ${statusClass}">${statusText}</span>
                    </div>
                    <div class="todo-date">
                        <i data-lucide="calendar"></i>
                        ${formattedDate}
                    </div>
                </div>
                <div class="todo-actions">
                    <button class="action-btn ${todo.status === 'pending' ? 'btn-status-pending' : 'btn-status-completed'}" 
                            onclick="changeTodoStatus(${todo.id}, '${todo.status === 'pending' ? 'completed' : 'pending'}')" 
                            title="Ubah status ke ${todo.status === 'pending' ? 'Completed' : 'Pending'}">
                        <i data-lucide="${statusIcon}"></i>
                    </button>
                    <button class="action-btn btn-secondary" onclick="editTodo(${todo.id})" title="Edit tugas">
                        <i data-lucide="edit"></i>
                    </button>
                    <button class="action-btn btn-danger" onclick="deleteTodo(${todo.id})" title="Hapus tugas">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            `;
            
            todoList.appendChild(todoItem);
        });
        
        // Inisialisasi ulang lucide icons
        lucide.createIcons();
    }
    
    // Ekspor fungsi ke global scope agar dapat diakses dari inline onclick
    window.deleteTodo = deleteTodo;
    window.editTodo = editTodo;
    window.toggleTodoStatus = toggleTodoStatus;
    window.changeTodoStatus = changeTodoStatus;
});