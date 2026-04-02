const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes     = require('./routes/authRoutes');
const examRoutes     = require('./routes/examRoutes');
const responseRoutes = require('./routes/responseRoutes');

dotenv.config();
connectDB();

const app = express();

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'https://exam-portal-frontend.vercel.app',
    /\.vercel\.app$/,
  ],
  credentials: true
}));

app.use(express.json());

app.use('/api/auth',      authRoutes);
app.use('/api/exams',     examRoutes);
app.use('/api/responses', responseRoutes);

app.get('/', (req, res) => {
  res.json({ message: '🎓 Exam Portal API is running...' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});