import express from 'express';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import Groq from 'groq-sdk';
import IntelReport from '../models/IntelReport.js';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

const getCompanyIntel = async (company, role) => {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const result = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{
      role: 'user',
      content: `You are a placement preparation expert. Research "${company}" for a "${role}" interview in India.
      Return ONLY valid JSON with no extra text, no markdown, no backticks:
      {
        "overview": "<2-3 sentence company overview>",
        "techStack": ["tech1", "tech2", "tech3"],
        "interviewRounds": ["Round 1: ...", "Round 2: ...", "Round 3: ..."],
        "typicalQuestions": ["question1", "question2", "question3", "question4", "question5"],
        "salaryRange": "<range in LPA for freshers>",
        "difficultyRating": <1-5>,
        "prepChecklist": ["item1", "item2", "item3", "item4", "item5"]
      }`
    }],
    max_tokens: 1000,
  });

  const raw = result.choices[0].message.content.trim();
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Invalid JSON response');
  return JSON.parse(jsonMatch[0]);
};

// POST /api/intel/search
router.post('/search', protect, aiLimiter, async (req, res) => {
  const { company, role } = req.body;
  if (!company || !role) {
    return res.status(400).json({ error: 'Company and role are required' });
  }

  try {
    // check cache — if same user searched same company+role in last 24h, return cached
    const cached = await IntelReport.findOne({
      userId: req.user._id,
      company: company.toLowerCase(),
      role: role.toLowerCase(),
      cachedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });

    if (cached) {
      return res.json({ reportId: cached._id, data: cached.data, cached: true });
    }

    const data = await getCompanyIntel(company, role);

    const report = await IntelReport.create({
      userId:  req.user._id,
      company: company.toLowerCase(),
      role:    role.toLowerCase(),
      data,
      cachedAt: new Date(),
    });

    res.status(201).json({ reportId: report._id, data, cached: false });

  } catch (err) {
    console.error('INTEL ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/intel/history
router.get('/history', protect, async (req, res) => {
  try {
    const reports = await IntelReport.find({ userId: req.user._id })
      .select('company role createdAt')
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/intel/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const report = await IntelReport.findById(req.params.id);
    if (!report) return res.status(404).json({ error: 'Report not found' });
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;