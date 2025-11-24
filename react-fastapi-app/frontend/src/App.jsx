import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

const API_URL = 'http://localhost:8000/api'

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API_URL}/tasks`)
      setTasks(response.data)
    } catch (error) {
      console.error('Error fetching tasks:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) return

    setLoading(true)
    try {
      await axios.post(`${API_URL}/tasks`, {
        title: title.trim(),
        description: description.trim() || null
      })
      setTitle('')
      setDescription('')
      fetchTasks()
    } catch (error) {
      console.error('Error creating task:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/tasks/${id}`)
      fetchTasks()
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  const handleToggleComplete = async (task) => {
    try {
      await axios.put(`${API_URL}/tasks/${task.id}`, {
        completed: !task.completed
      })
      fetchTasks()
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const startEdit = (task) => {
    setEditingId(task.id)
    setEditTitle(task.title)
    setEditDescription(task.description || '')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
    setEditDescription('')
  }

  const handleUpdate = async (id) => {
    if (!editTitle.trim()) return

    try {
      await axios.put(`${API_URL}/tasks/${id}`, {
        title: editTitle.trim(),
        description: editDescription.trim() || null
      })
      setEditingId(null)
      setEditTitle('')
      setEditDescription('')
      fetchTasks()
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>📋 Task Manager</h1>
        <p>Manage your tasks efficiently</p>
      </header>

      <div className="task-form-container">
        <form onSubmit={handleSubmit} className="task-form">
          <input
            type="text"
            placeholder="Task title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="task-input"
            disabled={loading}
          />
          <textarea
            placeholder="Description (optional)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="task-textarea"
            rows="3"
            disabled={loading}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Adding...' : 'Add Task'}
          </button>
        </form>
      </div>

      <div className="tasks-container">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks yet. Add one above!</p>
          </div>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className={`task-card ${task.completed ? 'completed' : ''}`}>
              {editingId === task.id ? (
                <div className="edit-form">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="task-input"
                  />
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="task-textarea"
                    rows="3"
                  />
                  <div className="edit-actions">
                    <button
                      onClick={() => handleUpdate(task.id)}
                      className="btn btn-save"
                    >
                      Save
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="btn btn-cancel"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="task-content">
                    <h3 className={task.completed ? 'strikethrough' : ''}>
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className={task.completed ? 'strikethrough' : ''}>
                        {task.description}
                      </p>
                    )}
                  </div>
                  <div className="task-actions">
                    <button
                      onClick={() => handleToggleComplete(task)}
                      className={`btn btn-toggle ${task.completed ? 'completed' : ''}`}
                    >
                      {task.completed ? '✓ Done' : 'Mark Done'}
                    </button>
                    <button
                      onClick={() => startEdit(task)}
                      className="btn btn-edit"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="btn btn-delete"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default App
