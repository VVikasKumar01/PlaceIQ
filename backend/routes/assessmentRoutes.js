const express = require('express');
const router = express.Router();
const { generateTest, mockInterview, analyzeResults } = require('../controllers/assessmentController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/generate', authMiddleware, generateTest);
router.post('/mock-interview', authMiddleware, mockInterview);
router.post('/analyze-results', authMiddleware, analyzeResults);

module.exports = router;
