const express = require('express');
const router = express.Router();
const {
  getAllExams, getExamById,
  createExam, updateExam, deleteExam
} = require('../controllers/examController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', protect, getAllExams);
router.get('/:id', protect, getExamById);
router.post('/', protect, adminOnly, createExam);
router.put('/:id', protect, adminOnly, updateExam);
router.delete('/:id', protect, adminOnly, deleteExam);

module.exports = router;