const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid'); // Using uuid to guarantee unique IDs for tasks

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json()); 

let tasks = [];

// --- API Endpoints ---

// GET: Fetch all tasks
app.get('/tasks', (req, res) => {
    res.status(200).json(tasks);
});

// POST: Create a new task
app.post('/tasks', (req, res) => {
    const { title } = req.body;
    
    // Validation to prevent empty tasks
    if (!title || title.trim() === '') {
        console.warn('Attempted to create a task with no title');
        return res.status(400).json({ error: 'Task title is required' });
    }

    const newTask = {
        id: uuidv4(),
        title: title.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    console.log(`Task created: ${newTask.title}`);
    
    res.status(201).json(newTask);
});

// PATCH: Update task status or title
app.patch('/tasks/:id', (req, res) => {
    const { id } = req.params;
    const { completed, title } = req.body; 

    // Find the specific task to update
    const taskIndex = tasks.findIndex(t => t.id === id);
    
    if (taskIndex === -1) {
        return res.status(404).json({ error: 'Task not found' });
    }

    // Update the completed status if it was passed in the request
    if (typeof completed === 'boolean') {
        tasks[taskIndex].completed = completed;
    }
    
    // Update the title if a valid new title was passed
    if (title && title.trim() !== '') {
        tasks[taskIndex].title = title.trim();
    }

    res.status(200).json(tasks[taskIndex]);
});

// DELETE: Remove a task
app.delete('/tasks/:id', (req, res) => {
    const { id } = req.params;
    const initialLength = tasks.length;
    
    // Filter out the task with the matching ID
    tasks = tasks.filter(t => t.id !== id);

    // If the array length didn't change, the ID didn't exist
    if (tasks.length === initialLength) {
        return res.status(404).json({ error: 'Task not found' });
    }

    res.status(200).json({ message: 'Task deleted successfully' });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Backend is up and running on http://localhost:${PORT}`);
});