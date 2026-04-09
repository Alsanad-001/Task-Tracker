import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- BONUS STATE ---
  const [filter, setFilter] = useState('all'); // For Filter Bonus 
  const [editingId, setEditingId] = useState(null); // For Edit Bonus 
  const [editingTitle, setEditingTitle] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Failed to fetch tasks');
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      setError('Check if backend is running!');
    } finally {
      setIsLoading(false);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTaskTitle })
      });
      const newSavedTask = await res.json();
      setTasks([...tasks, newSavedTask]);
      setNewTaskTitle('');
    } catch (err) {
      setError('Failed to add task');
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !currentStatus })
      });
      setTasks(tasks.map(t => t.id === id ? { ...t, completed: !currentStatus } : t));
    } catch (err) {
      setError('Update failed');
    }
  };

  const deleteTask = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      setTasks(tasks.filter(t => t.id !== id));
    } catch (err) {
      setError('Delete failed');
    }
  };

  const saveEdit = async (id) => {
    if (!editingTitle.trim()) return setEditingId(null);
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editingTitle })
      });
      setTasks(tasks.map(t => t.id === id ? { ...t, title: editingTitle } : t));
      setEditingId(null);
    } catch (err) {
      setError('Edit failed');
    }
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'completed') return t.completed;
    if (filter === 'incomplete') return !t.completed;
    return true;
  });

  return (
    <div style={{ maxWidth: '500px', margin: '50px auto', padding: '20px', fontFamily: 'sans-serif', textAlign: 'center', backgroundColor: '#1e1e1e', color: 'white', borderRadius: '12px' }}>
      <h1>Task Manager</h1>
      
      {error && <p style={{ color: '#ff4d4d' }}>{error}</p>}

      <form onSubmit={addTask} style={{ marginBottom: '20px' }}>
        <input 
          type="text" 
          value={newTaskTitle} 
          onChange={(e) => setNewTaskTitle(e.target.value)} 
          placeholder="What needs to be done?" 
          style={{ padding: '10px', width: '70%', borderRadius: '4px', border: 'none' }}
        />
        <button type="submit" style={{ padding: '10px', marginLeft: '5px', cursor: 'pointer' }}>Add Task</button>
      </form>

      <div style={{ marginBottom: '20px' }}>
        <button onClick={() => setFilter('all')} style={{ margin: '0 5px' }}>All</button>
        <button onClick={() => setFilter('incomplete')} style={{ margin: '0 5px' }}>Active</button>
        <button onClick={() => setFilter('completed')} style={{ margin: '0 5px' }}>Completed</button>
      </div>

      {isLoading ? <p>Loading...</p> : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {filteredTasks.map(task => (
            <li key={task.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid #444' }}>
              <input type="checkbox" checked={task.completed} onChange={() => toggleStatus(task.id, task.completed)} />
              
              {editingId === task.id ? (
                <input 
                  value={editingTitle} 
                  onChange={(e) => setEditingTitle(e.target.value)} 
                  onBlur={() => saveEdit(task.id)}
                  autoFocus
                />
              ) : (
                <span style={{ textDecoration: task.completed ? 'line-through' : 'none', flexGrow: 1, margin: '0 10px' }}>
                  {task.title}
                </span>
              )}

              <button onClick={() => { setEditingId(task.id); setEditingTitle(task.title); }} style={{ marginRight: '5px' }}>Edit</button>
              <button onClick={() => deleteTask(task.id)} style={{ backgroundColor: '#ff4d4d', color: 'white', border: 'none', padding: '5px', borderRadius: '4px' }}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;