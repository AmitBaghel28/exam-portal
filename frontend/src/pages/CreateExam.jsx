import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import {
  PlusCircle, Trash2, ChevronDown, ChevronUp,
  BookOpen, Clock, Award, Save, ArrowLeft, Plus
} from 'lucide-react';

const emptyQuestion = () => ({
  questionText: '', type: 'mcq',
  options: ['', '', '', ''],
  correctAnswer: 0, referenceAnswer: '', marks: 1,
});

export default function CreateExam() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(0);
  const [form, setForm] = useState({
    title: '', description: '', duration: 30, passingMarks: 0,
  });
  const [questions, setQuestions] = useState([emptyQuestion()]);

  const addQuestion = () => {
    setQuestions([...questions, emptyQuestion()]);
    setExpanded(questions.length);
  };

  const removeQuestion = (i) => {
    if (questions.length === 1)
      return toast.error('At least 1 question required');
    setQuestions(questions.filter((_, idx) => idx !== i));
    setExpanded(Math.max(0, expanded - 1));
  };

  const updateQ = (i, key, val) => {
    const updated = [...questions];
    updated[i] = { ...updated[i], [key]: val };
    setQuestions(updated);
  };

  const updateOption = (qi, oi, val) => {
    const updated = [...questions];
    updated[qi].options[oi] = val;
    setQuestions(updated);
  };

  const totalMarks = questions.reduce((s, q) => s + Number(q.marks || 1), 0);

  const handleSubmit = async () => {
    if (!form.title.trim()) return toast.error('Exam title required');
    if (!form.duration)     return toast.error('Duration required');
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim())
        return toast.error(`Question ${i+1}: text required`);
      if (q.type === 'mcq') {
        if (q.options.some(o => !o.trim()))
          return toast.error(`Question ${i+1}: fill all options`);
      }
    }
    try {
      setLoading(true);
      await API.post('/exams', {
        ...form,
        passingMarks: form.passingMarks || Math.floor(totalMarks * 0.4),
        questions,
      });
      toast.success('Exam created successfully! 🎉');
      navigate('/admin/manage-exams');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create exam');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate('/admin/dashboard')}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 
                       text-slate-400 hover:text-white transition-all">
            <ArrowLeft size={20}/>
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white">Create New Exam</h1>
            <p className="text-slate-400 mt-1">
              Add questions and configure exam settings
            </p>
          </div>
        </div>

        {/* Exam Details Card */}
        <div className="card mb-6">
          <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
            <BookOpen size={18} className="text-blue-400"/>
            Exam Details
          </h2>
          <div className="space-y-4">
            <div>
              <label className="label">Exam Title *</label>
              <input type="text" value={form.title}
                onChange={e => setForm({...form, title: e.target.value})}
                className="input-field"
                placeholder="e.g. Operating Systems Mid-Term"/>
            </div>
            <div>
              <label className="label">Description</label>
              <textarea value={form.description}
                onChange={e => setForm({...form, description: e.target.value})}
                className="input-field resize-none h-20"
                placeholder="Brief description of the exam..."/>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="label flex items-center gap-1.5">
                  <Clock size={13}/> Duration (minutes) *
                </label>
                <input type="number" value={form.duration} min="1"
                  onChange={e => setForm({...form, duration: e.target.value})}
                  className="input-field"/>
              </div>
              <div>
                <label className="label flex items-center gap-1.5">
                  <Award size={13}/> Passing Marks
                </label>
                <input type="number" value={form.passingMarks} min="0"
                  onChange={e => setForm({...form, passingMarks: e.target.value})}
                  className="input-field"
                  placeholder={`Auto: ${Math.floor(totalMarks*0.4)}`}/>
              </div>
              <div>
                <label className="label">Total Marks</label>
                <div className="input-field bg-slate-800 text-blue-400 
                               font-bold cursor-not-allowed">
                  {totalMarks}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Questions */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">
              Questions
              <span className="ml-2 text-sm font-normal text-slate-400">
                ({questions.length} added)
              </span>
            </h2>
            <button onClick={addQuestion}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 
                        text-white text-sm font-medium px-4 py-2 rounded-lg 
                        transition-all">
              <Plus size={16}/> Add Question
            </button>
          </div>

          <div className="space-y-3">
            {questions.map((q, i) => (
              <div key={i}
                className={`border rounded-xl overflow-hidden transition-all
                           ${expanded === i
                             ? 'border-blue-500/50 bg-slate-800/80'
                             : 'border-slate-700/50 bg-slate-800/30'}`}>

                {/* Question Header */}
                <div className="flex items-center justify-between px-5 py-4 
                               cursor-pointer"
                  onClick={() => setExpanded(expanded === i ? -1 : i)}>
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 bg-blue-600/20 text-blue-400 
                                    rounded-lg flex items-center justify-center 
                                    text-sm font-bold shrink-0">
                      {i+1}
                    </span>
                    <p className="text-slate-200 text-sm truncate">
                      {q.questionText || 
                        <span className="text-slate-500 italic">
                          Click to add question...
                        </span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium
                                    ${q.type === 'mcq'
                                      ? 'bg-blue-500/20 text-blue-400'
                                      : 'bg-purple-500/20 text-purple-400'}`}>
                      {q.type === 'mcq' ? 'MCQ' : 'Descriptive'}
                    </span>
                    <span className="text-xs text-slate-400">
                      {q.marks} mark{q.marks > 1 ? 's' : ''}
                    </span>
                    <button onClick={e => { e.stopPropagation(); removeQuestion(i); }}
                      className="p-1.5 rounded-lg hover:bg-red-500/20 text-slate-500 
                                hover:text-red-400 transition-all">
                      <Trash2 size={14}/>
                    </button>
                    {expanded === i
                      ? <ChevronUp size={16} className="text-slate-400"/>
                      : <ChevronDown size={16} className="text-slate-400"/>}
                  </div>
                </div>

                {/* Question Body */}
                {expanded === i && (
                  <div className="px-5 pb-5 border-t border-slate-700/50 pt-4 
                                 space-y-4">
                    {/* Question Text */}
                    <div>
                      <label className="label">Question Text *</label>
                      <textarea value={q.questionText}
                        onChange={e => updateQ(i, 'questionText', e.target.value)}
                        className="input-field resize-none h-20"
                        placeholder="Enter your question here..."/>
                    </div>

                    {/* Type + Marks */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="label">Question Type</label>
                        <div className="grid grid-cols-2 gap-2">
                          {['mcq', 'descriptive'].map(t => (
                            <button key={t} type="button"
                              onClick={() => updateQ(i, 'type', t)}
                              className={`py-2.5 rounded-lg border text-sm 
                                         font-medium transition-all
                                         ${q.type === t
                                           ? 'bg-blue-600 border-blue-500 text-white'
                                           : 'bg-slate-900 border-slate-700 '
                                           + 'text-slate-400 hover:border-slate-600'}`}>
                              {t === 'mcq' ? 'MCQ' : 'Descriptive'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="label">Marks</label>
                        <input type="number" value={q.marks} min="1"
                          onChange={e => updateQ(i, 'marks', Number(e.target.value))}
                          className="input-field"/>
                      </div>
                    </div>

                    {/* MCQ Options */}
                    {q.type === 'mcq' && (
                      <div>
                        <label className="label">Options & Correct Answer</label>
                        <div className="space-y-2">
                          {q.options.map((opt, oi) => (
                            <div key={oi} className="flex items-center gap-3">
                              <button type="button"
                                onClick={() => updateQ(i, 'correctAnswer', oi)}
                                className={`w-8 h-8 rounded-full border-2 flex items-center 
                                           justify-center text-xs font-bold shrink-0 
                                           transition-all
                                           ${q.correctAnswer === oi
                                             ? 'bg-emerald-500 border-emerald-500 text-white'
                                             : 'border-slate-600 text-slate-400 '
                                             + 'hover:border-slate-400'}`}>
                                {String.fromCharCode(65+oi)}
                              </button>
                              <input type="text" value={opt}
                                onChange={e => updateOption(i, oi, e.target.value)}
                                className="input-field py-2.5"
                                placeholder={`Option ${String.fromCharCode(65+oi)}`}/>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-slate-500 mt-2">
                          ✅ Click the letter button to mark correct answer
                        </p>
                      </div>
                    )}

                    {/* Descriptive Reference */}
                    {q.type === 'descriptive' && (
                      <div>
                        <label className="label">
                          Reference Answer
                          <span className="text-slate-500 font-normal ml-1">
                            (for admin review)
                          </span>
                        </label>
                        <textarea value={q.referenceAnswer}
                          onChange={e => updateQ(i,'referenceAnswer',e.target.value)}
                          className="input-field resize-none h-24"
                          placeholder="Expected answer for this question..."/>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between card">
          <div>
            <p className="text-white font-semibold">
              Ready to publish?
            </p>
            <p className="text-slate-400 text-sm">
              {questions.length} questions · {totalMarks} total marks · 
              {form.duration} minutes
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate('/admin/dashboard')}
              className="btn-secondary">
              Cancel
            </button>
            <button onClick={handleSubmit} disabled={loading}
              className="btn-primary flex items-center gap-2">
              <Save size={16}/>
              {loading ? 'Creating...' : 'Create Exam'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}