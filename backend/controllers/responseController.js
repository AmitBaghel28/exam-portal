const ExamResponse = require('../models/ExamResponse');
const Exam = require('../models/Exam');

// @POST /api/responses/submit — exam submit karo
const submitExam = async (req, res) => {
  try {
    const { examId, answers, timeTaken, warningCount } = req.body;

    // Check: already submitted?
    const existing = await ExamResponse.findOne({
      examId, studentId: req.user._id
    });
    if (existing) {
      return res.status(400).json({ message: 'You already submitted this exam' });
    }

    const exam = await Exam.findById(examId);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    let mcqScore = 0;
    const totalMarks = exam.totalMarks;

    // MCQ auto-grade karo
    const gradedAnswers = answers.map((ans) => {
      const question = exam.questions.id(ans.questionId);
      if (!question) return ans;

      if (question.type === 'mcq') {
        const isCorrect = ans.selectedOption === question.correctAnswer;
        if (isCorrect) mcqScore += question.marks || 1;
        return {
          ...ans,
          isCorrect,
          marksAwarded: isCorrect ? (question.marks || 1) : 0,
          questionType: 'mcq',
        };
      }
      return { ...ans, questionType: 'descriptive' };
    });

    // Koi descriptive question hai?
    const hasDescriptive = exam.questions.some(q => q.type === 'descriptive');
    const status = hasDescriptive ? 'pending_review' : 'evaluated';

    const response = await ExamResponse.create({
      examId,
      studentId: req.user._id,
      answers: gradedAnswers,
      mcqScore,
      totalScore: mcqScore,
      totalMarks,
      isPassed: mcqScore >= exam.passingMarks,
      status,
      timeTaken: timeTaken || 0,
      warningCount: warningCount || 0,
    });

    res.status(201).json(response);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/responses/my — student ki apni responses
const getMyResponses = async (req, res) => {
  try {
    const responses = await ExamResponse.find({ studentId: req.user._id })
      .populate('examId', 'title duration totalMarks passingMarks')
      .sort({ submittedAt: -1 });
    res.json(responses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/responses/all — admin: sabhi responses
const getAllResponses = async (req, res) => {
  try {
    const responses = await ExamResponse.find()
      .populate('examId', 'title totalMarks passingMarks')
      .populate('studentId', 'name email department')
      .sort({ submittedAt: -1 });
    res.json(responses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/responses/:id — single response detail
const getResponseById = async (req, res) => {
  try {
    const response = await ExamResponse.findById(req.params.id)
      .populate('examId')
      .populate('studentId', 'name email department');
    if (!response) return res.status(404).json({ message: 'Response not found' });
    res.json(response);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @PUT /api/responses/:id/evaluate — admin: descriptive evaluate karo
const evaluateResponse = async (req, res) => {
  try {
    const { descriptiveScores } = req.body;
    // descriptiveScores = [{ answerId, marksAwarded, adminRemarks }]

    const response = await ExamResponse.findById(req.params.id)
      .populate('examId');
    if (!response) return res.status(404).json({ message: 'Response not found' });

    let descriptiveScore = 0;

    response.answers = response.answers.map((ans) => {
      const update = descriptiveScores.find(
        s => s.answerId === ans._id.toString()
      );
      if (update && ans.questionType === 'descriptive') {
        ans.marksAwarded = update.marksAwarded;
        ans.adminRemarks = update.adminRemarks || '';
        descriptiveScore += update.marksAwarded;
      }
      return ans;
    });

    response.descriptiveScore = descriptiveScore;
    response.totalScore = response.mcqScore + descriptiveScore;
    response.isPassed = response.totalScore >= response.examId.passingMarks;
    response.status = 'evaluated';

    await response.save();
    res.json(response);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  submitExam, getMyResponses,
  getAllResponses, getResponseById, evaluateResponse
};