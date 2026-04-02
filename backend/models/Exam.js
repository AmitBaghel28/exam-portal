const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['mcq', 'descriptive'],
    required: true,
  },
  options: {
    type: [String],
    default: [],
  },
  correctAnswer: {
    type: Number, // MCQ ke liye index (0,1,2,3)
    default: null,
  },
  referenceAnswer: {
    type: String,
    default: '',
  },
  marks: {
    type: Number,
    default: 1,
  },
});

const examSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Exam title is required'],
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  duration: {
    type: Number, // minutes mein
    required: [true, 'Duration is required'],
  },
  totalMarks: {
    type: Number,
    default: 0,
  },
  passingMarks: {
    type: Number,
    default: 0,
  },
  questions: [questionSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  startTime: {
    type: Date,
    default: null,
  },
  endTime: {
    type: Date,
    default: null,
  },
}, { timestamps: true });

module.exports = mongoose.model('Exam', examSchema);