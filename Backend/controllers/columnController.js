const Column = require('../models/Column');
const Board = require('../models/Board');
const Task = require('../models/Task');
// Get a single column by ID
exports.getColumn = async (req, res) => {
	try {
		const column = await Column.findById(req.params.id)
			.populate('tasks')
			.populate('board');
		if (!column) {
			return res.status(404).json({ message: 'Column not found' });
		}
		res.json(column);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
};

// Create a new column
exports.createColumn = async (req, res) => {
	try {
		const { name, board } = req.body;
		if (!name || !board) {
			return res.status(400).json({ message: 'Name and board are required' });
		}
		const column = new Column({ name, board });
		await column.save();
		res.status(201).json(column);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
};

// Update a column
exports.updateColumn = async (req, res) => {
	try {
		const { name, tasks } = req.body;
		const column = await Column.findById(req.params.id);
		if (!column) {
			return res.status(404).json({ message: 'Column not found' });
		}
		if (name !== undefined) column.name = name;
		if (tasks !== undefined) column.tasks = tasks;
		await column.save();
		res.json(column);
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
};

// Delete a column
exports.deleteColumn = async (req, res) => {
	try {
		const column = await Column.findByIdAndDelete(req.params.id);
		if (!column) {
			return res.status(404).json({ message: 'Column not found' });
		}
		res.json({ message: 'Column deleted' });
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
};
