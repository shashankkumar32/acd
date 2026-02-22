const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://shashankofficial3209_db_user:A3HyvdN7i4xJaQLH@cluster0.bxbl7st.mongodb.net/?appName=Cluster0';

// --- Mongoose Schema ---
const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  language: { type: String, default: 'General' },
  timestamp: { type: String },
  receivedAt: { type: Date, default: Date.now },
});

const Question = mongoose.model('Question', questionSchema);

// --- Middleware ---
app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Connect to MongoDB ---
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// -------------------------------------------------------
// POST /api/questions
// Body: { question, language, timestamp }
// -------------------------------------------------------
app.post('/api/questions', async (req, res) => {
  const { question, language, timestamp } = req.body;

  if (!question || typeof question !== 'string' || !question.trim()) {
    return res.status(400).json({ success: false, error: 'question field is required' });
  }

  try {
    const entry = await Question.create({
      question: question.trim(),
      language: language || 'General',
      timestamp: timestamp || new Date().toISOString(),
    });

    console.log(`[${new Date().toISOString()}] ✅ Saved — id: ${entry._id}`);
    console.log(`   Language : ${entry.language}`);
    console.log(`   Question : ${entry.question.substring(0, 120)}${entry.question.length > 120 ? '...' : ''}`);

    return res.status(201).json({ success: true, id: entry._id, message: 'Question stored in MongoDB' });
  } catch (err) {
    console.error('DB error:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------
// GET /api/questions — fetch all stored questions
// -------------------------------------------------------
app.get('/api/questions', async (req, res) => {
  try {
    const questions = await Question.find().sort({ receivedAt: -1 }).limit(100);
    return res.json({ success: true, count: questions.length, questions });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------
// GET /health — health check
// -------------------------------------------------------
app.get('/health', (req, res) => {
  const state = mongoose.connection.readyState;
  const dbStatus = ['disconnected', 'connected', 'connecting', 'disconnecting'][state] || 'unknown';
  res.json({ status: 'ok', message: 'Interview Co-Pilot Backend', db: dbStatus });
});

// --- Start ---
app.listen(PORT, () => {
  console.log(`\n🚀 Backend running at http://localhost:${PORT}`);
  console.log(`   POST http://localhost:${PORT}/api/questions`);
  console.log(`   GET  http://localhost:${PORT}/api/questions\n`);
});
