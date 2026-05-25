"use client";

import { useState, useEffect, useCallback } from "react";

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HomePage() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState(null);

  // ── Fetch tasks ──
  const fetchTasks = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/tasks");
      if (!res.ok) throw new Error("Erro ao buscar tarefas");
      const data = await res.json();
      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // ── Add task ──
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim() || adding) return;

    setAdding(true);
    setError(null);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error("Erro ao adicionar tarefa");
      const data = await res.json();
      setTasks((prev) => [data.task, ...prev]);
      setTitle("");
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  // ── Toggle completed ──
  const handleToggle = async (task) => {
    const updated = { ...task, completed: !task.completed };
    setTasks((prev) =>
      prev.map((t) => (t.taskId === task.taskId ? updated : t))
    );
    try {
      const res = await fetch(`/api/tasks/${task.taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed }),
      });
      if (!res.ok) throw new Error("Erro ao atualizar tarefa");
    } catch (err) {
      setError(err.message);
      setTasks((prev) =>
        prev.map((t) => (t.taskId === task.taskId ? task : t))
      );
    }
  };

  // ── Delete task ──
  const handleDelete = async (taskId) => {
    setTasks((prev) => prev.filter((t) => t.taskId !== taskId));
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erro ao deletar tarefa");
    } catch (err) {
      setError(err.message);
      fetchTasks();
    }
  };

  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  const pending = total - done;

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <div className="header-top">
          <h1>tarefas</h1>
          {total > 0 && (
            <span className="header-badge">{total}</span>
          )}
        </div>
        <p>Mantenha o foco no que importa.</p>
      </div>

      {/* Add Task Form */}
      <div className="form-card">
        <form className="form-row" onSubmit={handleAdd}>
          <input
            className="input"
            type="text"
            placeholder="Nova tarefa..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            disabled={adding}
            autoFocus
          />
          <button
            className="btn btn-primary"
            type="submit"
            disabled={adding || !title.trim()}
          >
            {adding ? "..." : "+ Adicionar"}
          </button>
        </form>
      </div>

      {/* Error */}
      {error && (
        <div className="error-banner">⚠ {error}</div>
      )}

      {/* Stats */}
      {total > 0 && (
        <div className="stats">
          <div className="stat">pendentes <span>{pending}</span></div>
          <div className="stat">concluídas <span>{done}</span></div>
        </div>
      )}

      {/* Section label */}
      {total > 0 && (
        <div className="section-label">lista</div>
      )}

      {/* Task List */}
      {loading ? (
        <div className="loading">
          <div className="spinner" />
          <p>carregando...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">◎</div>
          <p>Nenhuma tarefa ainda.<br />Adicione algo acima.</p>
        </div>
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <div
              key={task.taskId}
              className={`task-item${task.completed ? " completed" : ""}`}
            >
              {/* Checkbox */}
              <button
                className={`checkbox btn${task.completed ? " checked" : ""}`}
                onClick={() => handleToggle(task)}
                title={task.completed ? "Marcar como pendente" : "Marcar como concluída"}
              >
                {task.completed && <span className="checkmark">✓</span>}
              </button>

              {/* Content */}
              <div className="task-content">
                <div className="task-title">{task.title}</div>
                <div className="task-meta">{formatDate(task.createdAt)}</div>
              </div>

              {/* Delete */}
              <button
                className="btn btn-delete"
                onClick={() => handleDelete(task.taskId)}
                title="Deletar tarefa"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
