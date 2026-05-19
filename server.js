const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ======================================
// FILE DATABASE
// ======================================

const DATA_FILE = path.join(__dirname, 'data.json');

// ======================================
// MIDDLEWARE
// ======================================

app.use(cors());
app.use(express.json());

// ======================================
// INITIALIZE DATABASE
// ======================================

async function initializeDatabase() {
    const exists = await fs.pathExists(DATA_FILE);

    if (!exists) {
        await fs.writeJson(DATA_FILE, { tasks: [] });
    }
}

initializeDatabase();

// ======================================
// HELPER FUNCTIONS
// ======================================

async function readTasks() {
    const data = await fs.readJson(DATA_FILE);
    return data.tasks || [];
}

async function saveTasks(tasks) {
    await fs.writeJson(DATA_FILE, { tasks }, { spaces: 2 });
}

// ======================================
// ROUTES
// ======================================

// HEALTH CHECK
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Task Manager API Running'
    });
});

// ======================================
// GET ALL TASKS
// ======================================

app.get('/api/tasks', async (req, res) => {
    try {
        const tasks = await readTasks();

        res.json({
            success: true,
            count: tasks.length,
            tasks
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch tasks'
        });
    }
});

// ======================================
// ADD TASK
// ======================================

app.post('/api/tasks', async (req, res) => {
    try {

        const tasks = await readTasks();

        const newTask = {
            id: Date.now(),
            text: req.body.text,
            category: req.body.category || 'General',
            priority: req.body.priority || 'Low',
            completed: false,
            timeLeft: req.body.timeLeft || 0,
            timerActive: false,
            createdAt: new Date()
        };

        tasks.push(newTask);

        await saveTasks(tasks);

        res.status(201).json({
            success: true,
            message: 'Task added successfully',
            task: newTask
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to add task'
        });

    }
});

// ======================================
// UPDATE TASK
// ======================================

app.put('/api/tasks/:id', async (req, res) => {
    try {

        const id = parseInt(req.params.id);

        let tasks = await readTasks();

        const taskIndex = tasks.findIndex(task => task.id === id);

        if (taskIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        tasks[taskIndex] = {
            ...tasks[taskIndex],
            ...req.body
        };

        await saveTasks(tasks);

        res.json({
            success: true,
            message: 'Task updated successfully',
            task: tasks[taskIndex]
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to update task'
        });

    }
});

// ======================================
// DELETE TASK
// ======================================

app.delete('/api/tasks/:id', async (req, res) => {
    try {

        const id = parseInt(req.params.id);

        let tasks = await readTasks();

        const filteredTasks = tasks.filter(task => task.id !== id);

        await saveTasks(filteredTasks);

        res.json({
            success: true,
            message: 'Task deleted successfully'
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to delete task'
        });

    }
});

// ======================================
// GET CATEGORIES
// ======================================

app.get('/api/categories', (req, res) => {

    const categories = [
        'Work',
        'Personal',
        'Urgent',
        'School',
        'Projects',
        'Assignments'
    ];

    res.json({
        success: true,
        categories
    });

});

// ======================================
// START SERVER
// ======================================

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});