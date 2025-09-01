const express = require('express');
const router = express.Router();

const { authMiddleware } = require('../middleware/auth');   // import correctly
const { askQuestion } = require('../controllers/qaController');

// POST /api/qa
router.post('/', authMiddleware, askQuestion);

module.exports = router;
