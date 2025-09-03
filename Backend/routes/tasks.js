const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  updateSubtask, 
  dragTask
} = require('../controllers/taskController');

// Example middleware for authentication (replace with your actual middleware)
const auth = require('../middleware/auth');

// Get all tasks for a column
router.get('/column/:columnId', auth.protect, getTasks);

// Get single task
router.get('/:id', auth.protect, getTask);

// Create new task
router.post('/', auth.protect, createTask);

// Update task
router.put('/:id', auth.protect, updateTask);

// Delete task
router.delete('/:id', auth.protect, deleteTask);

// Update subtask completion status
router.patch('/:taskId/subtasks/:subtaskId', auth.protect, updateSubtask);

// Drag and drop task
router.patch('/:id/drag', auth.protect, dragTask);

module.exports = router;
