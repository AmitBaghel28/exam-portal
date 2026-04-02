const express = require('express');
const router = express.Router();
const {
  submitExam, getMyResponses,
  getAllResponses, getResponseById, evaluateResponse
} = require('../controllers/responseController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/submit', protect, submitExam);
router.get('/my', protect, getMyResponses);
router.get('/all', protect, adminOnly, getAllResponses);
router.get('/:id', protect, getResponseById);
router.put('/:id/evaluate', protect, adminOnly, evaluateResponse);

module.exports = router;