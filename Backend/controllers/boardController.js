const Board = require('../models/Board');
const Column = require('../models/Column');
const Task = require('../models/Task');

// Get all boards for a user
const getBoards = async (req, res) => {
  try {
    const boards = await Board.find({ user: req.user.id }).populate('columns');
    res.json(boards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single board
const getBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id)
      .populate({
        path: 'columns',
        populate: {
          path: 'tasks',
          model: 'Task'
        }
      });
    
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }
    
    // Check if user owns the board
    if (board.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    res.json(board);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new board
const createBoard = async (req, res) => {
  try {
    const { name, columns } = req.body;
    
    const board = new Board({
      name,
      user: req.user.id,
      isActive: true
    });
    
    const createdBoard = await board.save();
    
    // Create columns
    if (columns && columns.length > 0) {
      for (const columnData of columns) {
        const column = new Column({
          name: columnData.name,
          board: createdBoard._id
        });
        
        const createdColumn = await column.save();
        createdBoard.columns.push(createdColumn._id);
      }
      
      await createdBoard.save();
    }
    
    res.status(201).json(createdBoard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update board
const updateBoard = async (req, res) => {
  try {
    const { name, columns } = req.body;
    const board = await Board.findById(req.params.id);
    
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }
    
    // Check if user owns the board
    if (board.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    board.name = name || board.name;
    
    // Update columns if provided
    if (columns) {
      // Remove existing columns and their tasks
      await Column.deleteMany({ board: board._id });
      board.columns = [];
      
      // Create new columns
      for (const columnData of columns) {
        const column = new Column({
          name: columnData.name,
          board: board._id
        });
        
        const createdColumn = await column.save();
        board.columns.push(createdColumn._id);
      }
    }
    
    const updatedBoard = await board.save();
    res.json(updatedBoard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete board
const deleteBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }
    
    // Check if user owns the board
    if (board.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Delete all columns and tasks associated with this board
    await Column.deleteMany({ board: board._id });
    await Task.deleteMany({ board: board._id });
    await Board.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Board removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Set board as active
const setBoardActive = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Set all boards to inactive first
    await Board.updateMany(
      { user: req.user.id },
      { isActive: false }
    );
    
    // Set the selected board to active
    const board = await Board.findByIdAndUpdate(
      id,
      { isActive: true },
      { new: true }
    );
    
    res.json(board);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBoards,
  getBoard,
  createBoard,
  updateBoard,
  deleteBoard,
  setBoardActive
};