const express = require('express');
const router = express.Router();
const { evaluateCandidate, getRoles, createRole } = require('../controllers/companyController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/evaluate', authMiddleware, evaluateCandidate);
router.get('/roles', authMiddleware, getRoles);
router.post('/roles', authMiddleware, createRole);

module.exports = router;
