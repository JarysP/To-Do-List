const API_URL = 'http://localhost:3000/api/tasks';

// Cargar tareas al iniciar
document.addEventListener('DOMContentLoaded', fetchTasks);

// Obtener todas las tareas
async function fetchTasks() {
    try {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error('Error al cargar tareas');
        }
        
        const tasks = await response.json();
        renderTasks(tasks);
        updateStats(tasks);
    } catch (error) {
        console.error('Error:', error);
        showError('No se pudieron cargar las tareas');
    }
}

// Renderizar tareas en el DOM
function renderTasks(tasks) {
    const tasksList = document.getElementById('tasksList');
    
    if (tasks.length === 0) {
        tasksList.innerHTML = '<p class="empty">No hay tareas. ¡Agrega una!</p>';
        return;
    }
    
    tasksList.innerHTML = tasks.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <input 
                type="checkbox" 
                ${task.completed ? 'checked' : ''}
                onchange="toggleTask(${task.id}, ${!task.completed})">
            <span class="task-text">${escapeHtml(task.text)}</span>
            <button class="delete-btn" onclick="deleteTask(${task.id})">🗑️</button>
        </div>
    `).join('');
}

// Agregar nueva tarea
async function addTask() {
    const input = document.getElementById('taskInput');
    const text = input.value.trim();
    
    if (!text) {
        showError('Por favor escribe una tarea');
        return;
    }
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });
        
        if (!response.ok) {
            throw new Error('Error al agregar tarea');
        }
        
        input.value = '';
        await fetchTasks();
    } catch (error) {
        console.error('Error:', error);
        showError('No se pudo agregar la tarea');
    }
}

// Marcar tarea como completada/incompleta
async function toggleTask(id, completed) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed })
        });
        
        if (!response.ok) {
            throw new Error('Error al actualizar tarea');
        }
        
        await fetchTasks();
    } catch (error) {
        console.error('Error:', error);
        showError('No se pudo actualizar la tarea');
    }
}

// Eliminar tarea
async function deleteTask(id) {
    if (!confirm('¿Estás seguro de eliminar esta tarea?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Error al eliminar tarea');
        }
        
        await fetchTasks();
    } catch (error) {
        console.error('Error:', error);
        showError('No se pudo eliminar la tarea');
    }
}

// Actualizar estadísticas
function updateStats(tasks) {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
}

// Manejar Enter en el input
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        addTask();
    }
}

// Escapar HTML para prevenir XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Mostrar errores
function showError(message) {
    alert(message); 
}