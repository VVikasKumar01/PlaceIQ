const express = require('express');
const router = express.Router();
const { parseResume } = require('../controllers/resumeController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/parse', authMiddleware, parseResume);

module.exports = router;
