const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { keywordSearch, semanticSearch } = require('../controllers/searchController');


router.get('/', authMiddleware, keywordSearch);
router.post('/semantic', authMiddleware, semanticSearch);


module.exports = router;