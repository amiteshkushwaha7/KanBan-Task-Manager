const Task = require('../models/Task');
const Column = require('../models/Column');
const Board = require('../models/Board');

// Get all tasks for a column
const getTasks = async (req, res) => {
  try {
    const column = await Column.findById(req.params.columnId);
    
    if (!column) {
      return res.status(404).json({ message: 'Column not found' });
    }
    
    // Check if user owns the column's board
    const board = await Board.findById(column.board);
    if (board.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    const tasks = await Task.find({ column: req.params.columnId });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single task
const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    // Check if user owns the task's board
    const column = await Column.findById(task.column);
    const board = await Board.findById(column.board);
    
    if (board.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new task
const createTask = async (req, res) => {
  try {
    const { title, description, status, subtasks, columnId } = req.body;
    // Validate required fields
    if (!title || !status || !columnId) {
      return res.status(400).json({ message: 'Missing required fields: title, status, or columnId' });
    }
    // Validate columnId format
    if (!columnId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Invalid columnId format' });
    }
    const column = await Column.findById(columnId);
    if (!column) {
      return res.status(404).json({ message: 'Column not found' });
    }
    // Check if user owns the column's board
    const board = await Board.findById(column.board);
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }
    if (board.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    const task = new Task({
      title,
      description,
      status,
      subtasks: subtasks || [],
      column: columnId
    });
    const createdTask = await task.save();
    // Add task to column
    column.tasks.push(createdTask._id);
    await column.save();
    res.status(201).json(createdTask);
  } catch (error) {
    console.error('Error in createTask:', error);
    res.status(500).json({ message: error.message });
  }
};

// Update task
const updateTask = async (req, res) => {
  try {
    const { title, description, status, subtasks, newColIndex, prevColIndex } = req.body;
    
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    // Check if user owns the task's board
    const column = await Column.findById(task.column);
    const board = await Board.findById(column.board);
    
    if (board.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    task.title = title || task.title;
    task.description = description || task.description;
    task.status = status || task.status;
    task.subtasks = subtasks || task.subtasks;
    
    // Handle column change if needed
    if (newColIndex !== undefined && prevColIndex !== undefined && newColIndex !== prevColIndex) {
      const oldColumn = await Column.findById(task.column);
      const newColumn = await Column.findOne({ board: column.board }).skip(newColIndex);
      
      if (oldColumn && newColumn) {
        // Remove from old column
        oldColumn.tasks = oldColumn.tasks.filter(t => t.toString() !== task._id.toString());
        await oldColumn.save();
        
        // Add to new column
        newColumn.tasks.push(task._id);
        await newColumn.save();
        
        task.column = newColumn._id;
      }
    }
    
    const updatedTask = await task.save();
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete task
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    // Check if user owns the task's board
    const column = await Column.findById(task.column);
    const board = await Board.findById(column.board);
    
    if (board.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Remove task from column
    column.tasks = column.tasks.filter(t => t.toString() !== task._id.toString());
    await column.save();
    
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update subtask completion status
const updateSubtask = async (req, res) => {
  try {
    const { isCompleted } = req.body;
    const task = await Task.findById(req.params.taskId);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    // Check if user owns the task's board
    const column = await Column.findById(task.column);
    const board = await Board.findById(column.board);
    
    if (board.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    const subtask = task.subtasks.id(req.params.subtaskId);
    if (!subtask) {
      return res.status(404).json({ message: 'Subtask not found' });
    }
    
    subtask.isCompleted = isCompleted !== undefined ? isCompleted : !subtask.isCompleted;
    
    const updatedTask = await task.save();
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Drag and drop task
const dragTask = async (req, res) => {
  try {
    const { colIndex, prevColIndex, taskIndex } = req.body;
    const taskId = req.params.id;
    
    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    // Check if user owns the task's board
    const oldColumn = await Column.findById(task.column);
    const board = await Board.findById(oldColumn.board);
    
    if (board.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    if (colIndex !== prevColIndex) {
      const newColumn = await Column.findOne({ board: oldColumn.board }).skip(colIndex);
      
      if (oldColumn && newColumn) {
        // Remove from old column
        oldColumn.tasks = oldColumn.tasks.filter(t => t.toString() !== taskId);
        await oldColumn.save();
        
        // Add to new column
        newColumn.tasks.push(taskId);
        await newColumn.save();
        
        task.column = newColumn._id;
        task.status = newColumn.name;
        await task.save();
      }
    }
    
    res.json({ message: 'Task moved successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  updateSubtask,
  dragTask
};