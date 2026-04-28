const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/authMiddleware');

// Helper function: Pseudo-AI Priority Assignment
const analyzePriority = (title) => {
  const lowerTitle = title.toLowerCase();
  const highKeywords = ['urgent', 'asap', 'important', 'deadline', 'critical', 'emergency'];
  const mediumKeywords = ['soon', 'moderate', 'today', 'tomorrow'];
  
  for (const word of highKeywords) {
    if (lowerTitle.includes(word)) return 'high';
  }
  for (const word of mediumKeywords) {
    if (lowerTitle.includes(word)) return 'medium';
  }
  return 'low'; // Default
};

// @route   GET /api/tasks/seed
// @desc    Seed mock data for the authenticated user
// @access  Private
router.get('/seed', protect, async (req, res) => {
  try {
    const today = new Date();
    const mockTasks = [
      {
        title: 'Review weekly progress report',
        status: 'completed',
        priority: 'medium',
        user: req.user.id,
        createdAt: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        completedAt: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        title: 'Submit tax documents',
        status: 'completed',
        priority: 'high',
        user: req.user.id,
        createdAt: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        completedAt: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000)
      },
      {
        title: 'Team meeting sync',
        status: 'completed',
        priority: 'low',
        user: req.user.id,
        createdAt: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        completedAt: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        title: 'Grocery shopping',
        status: 'completed',
        priority: 'low',
        user: req.user.id,
        createdAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        completedAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        title: 'Fix critical production bug',
        status: 'completed',
        priority: 'high',
        user: req.user.id,
        createdAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        completedAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000)
      }
    ];

    await Task.insertMany(mockTasks);
    res.json({ message: 'Mock historical tasks injected successfully!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   GET /api/tasks
// @desc    Get all user tasks
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   POST /api/tasks
// @desc    Create a task
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { title, manualPriority } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    // Determine priority (manual override or AI-based)
    const priority = manualPriority || analyzePriority(title);

    const task = await Task.create({
      title,
      priority,
      user: req.user.id,
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update a task (e.g., mark as completed)
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Make sure the logged in user matches the task user
    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    const { status } = req.body;
    let completedAt = task.completedAt;

    if (status === 'completed' && task.status !== 'completed') {
      completedAt = new Date();
    } else if (status === 'pending') {
      completedAt = null;
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { ...req.body, completedAt },
      { new: true }
    );

    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Make sure the logged in user matches the task user
    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    await task.deleteOne();
    res.json({ id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
