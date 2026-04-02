const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  questionType: {
    type: String,
    enum: ['mcq', 'descriptive'],
  },
  selectedOption: {
    type: Number, // MCQ ke liye
    default: null,
  },
  descriptiveAnswer: {
    type: String, // Descriptive ke liye
    default: '',
  },
  isCorrect: {
    type: Boolean,
    default: false,
  },
  marksAwarded: {
    type: Number,
    default: 0,
  },
  adminRemarks: {
    type: String,
    default: '',
  },
});

const examResponseSchema = new mongoose.Schema({
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  answers: [answerSchema],
  mcqScore: {
    type: Number,
    default: 0,
  },
  descriptiveScore: {
    type: Number,
    default: 0,
  },
  totalScore: {
    type: Number,
    default: 0,
  },
  totalMarks: {
    type: Number,
    default: 0,
  },
  isPassed: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ['submitted', 'evaluated', 'pending_review'],
    default: 'submitted',
  },
  warningCount: {
    type: Number,
    default: 0,
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
  timeTaken: {
    type: Number, // seconds mein
    default: 0,
  },
}, { timestamps: true });

module.exports = mongoose.model('ExamResponse', examResponseSchema);