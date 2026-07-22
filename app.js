/* ===== JS PERFORMANT AVEC CLASSE ===== */
class TaskManager {
  constructor() {
    this.tasks = this.loadTasks();
    this.currentFilter = 'all';
    this.grid = document.getElementById('tasksGrid');
    this.form = document.getElementById('taskForm');
    this.init();
  }

  init() {
    this.form.addEventListener('submit', (e) => this.addTask(e));
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => this.setFilter(e));
    });
    this.grid.addEventListener('click', (e) => this.handleTaskAction(e)); // Event delegation
    this.render();
  }

  generateId() { return Date.now().toString(36) + Math.random().toString(36).substr(2); }

  addTask(e) {
    e.preventDefault();
    const title = document.getElementById('title').value.trim();
    if (!title) return;

    const newTask = {
      id: this.generateId(),
      title,
      description: document.getElementById('description').value.trim(),
      priority: document.getElementById('priority').value,
      completed: false,
      createdAt: Date.now()
    };
   
    this.tasks.unshift(newTask);
    this.saveTasks();
    this.form.reset();
    this.render();
  }

  toggleComplete(id) {
    this.tasks = this.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    this.saveTasks();
    this.render();
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.saveTasks();
    this.render();
  }

  setFilter(e) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    this.currentFilter = e.target.dataset.filter;
    this.render();
  }

  getFilteredTasks() {
    if (this.currentFilter === 'active') return this.tasks.filter(t => !t.completed);
    if (this.currentFilter === 'completed') return this.tasks.filter(t => t.completed);
    return this.tasks;
  }

  handleTaskAction(e) {
    const btn = e.target.closest('.icon-btn');
    if (!btn) return;
    const id = btn.closest('.task-card').dataset.id;
    if (btn.classList.contains('complete')) this.toggleComplete(id);
    if (btn.classList.contains('delete')) this.deleteTask(id);
  }

  render() {
    const filtered = this.getFilteredTasks();
    if (filtered.length === 0) {
      this.grid.innerHTML = `<div class="empty">Aucune tâche ici. Ajoute-en une !</div>`;
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach(task => {
      const card = document.createElement('div');
      card.className = `task-card ${task.completed ? 'completed' : ''}`;
      card.dataset.id = task.id;
      card.innerHTML = `
        <div class="task-header">
          <h3 class="task-title">${this.escape(task.title)}</h3>
          <span class="priority ${task.priority}">${task.priority}</span>
        </div>
        <p class="task-desc">${this.escape(task.description) || 'Pas de description'}</p>
        <div class="task-actions">
          <button class="icon-btn complete">${task.completed ? '↩ Annuler' : '✓ Terminer'}</button>
          <button class="icon-btn delete">🗑 Supprimer</button>
        </div>
      `;
      fragment.appendChild(card);
    });
    this.grid.innerHTML = '';
    this.grid.appendChild(fragment);
  }

  escape(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  saveTasks() {
    localStorage.setItem('taskmaster_pro', JSON.stringify(this.tasks));
  }

  loadTasks() {
    return JSON.parse(localStorage.getItem('taskmaster_pro')) || [];
  }
}

// Lancement
document.addEventListener('DOMContentLoaded', () => new TaskManager());