const Exam = require('../models/Exam');

// @GET /api/exams — sabhi exams
const getAllExams = async (req, res) => {
  try {
    const exams = await Exam.find({ isActive: true })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/exams/:id — single exam
const getExamById = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id)
      .populate('createdBy', 'name email');
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    res.json(exam);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @POST /api/exams — exam create karo (admin)
const createExam = async (req, res) => {
  try {
    const { title, description, duration, 
            passingMarks, questions, startTime, endTime } = req.body;

    // Total marks calculate karo
    const totalMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);

    const exam = await Exam.create({
      title, description, duration,
      totalMarks,
      passingMarks: passingMarks || Math.floor(totalMarks * 0.4),
      questions,
      createdBy: req.user._id,
      startTime: startTime || null,
      endTime: endTime || null,
    });

    res.status(201).json(exam);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/exams/:id — exam update karo (admin)
const updateExam = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    const updated = await Exam.findByIdAndUpdate(
      req.params.id, req.body, { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @DELETE /api/exams/:id — exam delete karo (admin)
const deleteExam = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    await exam.deleteOne();
    res.json({ message: 'Exam deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { 
  getAllExams, getExamById, 
  createExam, updateExam, deleteExam 
};