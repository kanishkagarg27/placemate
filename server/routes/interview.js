import express from 'express';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { streamInterview, generateScorecard } from '../services/groq.service.js';
import InterviewSession from '../models/InterviewSession.js';

const router = express.Router();

// POST /api/interview/start
router.post('/start', protect, async (req, res) => {
  const { role, company, roundType } = req.body;
  try {
    const session = await InterviewSession.create({
      userId: req.user._id,
      role, company, roundType,
      messages: [],
    });
    res.status(201).json({ sessionId: session._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/interview/:id/message
router.post('/:id/message', protect, aiLimiter, async (req, res) => {
  const { userMessage } = req.body;
  try {
    const session = await InterviewSession.findById(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    if (userMessage) {
      session.messages.push({ role: 'user', content: userMessage });
      await session.save();
    }

    const freshSession = await InterviewSession.findById(req.params.id);

    const aiText = await streamInterview(
      freshSession.messages,
      freshSession.role,
      freshSession.company,
      freshSession.roundType,
      res
    );

    await InterviewSession.findByIdAndUpdate(req.params.id, {
      $push: { messages: { role: 'assistant', content: aiText } }
    });

  } catch (err) {
    console.error('INTERVIEW ERROR:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    }
  }
});

// POST /api/interview/:id/end
router.post('/:id/end', protect, async (req, res) => {
  try {
    const session = await InterviewSession.findById(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    if (session.messages.length === 0) {
      return res.status(400).json({ error: 'No messages to analyze' });
    }

    const scorecard = await generateScorecard(session.messages);
    session.scorecard = scorecard;
    session.completedAt = new Date();
    await session.save();

    res.json({ scorecard, sessionId: session._id });
  } catch (err) {
    console.error('SCORECARD ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/interview/history — must be before /:id
router.get('/history', protect, async (req, res) => {
  try {
    const sessions = await InterviewSession.find({ userId: req.user._id })
      .select('role company roundType scorecard completedAt createdAt')
      .sort({ createdAt: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/interview/:id — must be after /history
router.get('/:id', protect, async (req, res) => {
  try {
    const session = await InterviewSession.findById(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;