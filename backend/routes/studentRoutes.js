const express = require('express');
const router = express.Router();
const { updateProfile, analyzeProfile } = require('../controllers/studentController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/profile', authMiddleware, updateProfile);
router.post('/analyze', authMiddleware, analyzeProfile);

module.exports = router;
