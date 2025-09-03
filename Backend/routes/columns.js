const express = require('express');
const router = express.Router();

// You need to implement columnController.js methods
const columnController = require('../controllers/columnController');

// Example middleware for authentication (replace with your actual middleware)
const auth = require('../middleware/auth');

// Example routes (implement these in columnController.js)
router.get('/:id', auth.protect, columnController.getColumn);   
router.post('/', auth.protect, columnController.createColumn); 
router.put('/:id', auth.protect, columnController.updateColumn); 
router.delete('/:id', auth.protect, columnController.deleteColumn);

module.exports = router;
