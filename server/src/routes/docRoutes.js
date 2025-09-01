const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');

const {
  createDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc
} = require('../controllers/docController');

// Get all docs
router.get('/', authMiddleware, getDocs);

// Create a new doc
router.post('/', authMiddleware, createDoc);

// Get single doc
router.get('/:id', authMiddleware, getDoc);

// Update a doc (admin or owner handled in controller)
router.put('/:id', authMiddleware, updateDoc);

// Delete a doc (admin or owner handled in controller)
router.delete('/:id', authMiddleware, deleteDoc);

module.exports = router;
