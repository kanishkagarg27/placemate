import express from 'express';
import multer from 'multer';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { analyzeResume } from '../services/gemini.service.js';
import Resume from '../models/Resume.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const upload = multer({
  dest: path.join(__dirname, '../uploads/'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files allowed'));
  },
});

// POST /api/resume/analyze
router.post('/analyze', protect, aiLimiter, upload.single('resume'), async (req, res) => {
  const tempPath = req.file?.path;
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const { jobDescription = '' } = req.body;
    const pdfBuffer = fs.readFileSync(tempPath);

    const analysis = await analyzeResume(pdfBuffer, jobDescription);

    const resume = await Resume.create({
      userId:        req.user._id,
      cloudinaryUrl: 'pending',
      publicId:      'pending',
      originalName:  req.file.originalname,
      jobDescription,
      analysis,
    });

    res.status(201).json({ resumeId: resume._id, analysis });

  } catch (err) {
    console.error('RESUME ERROR:', err.message);
    res.status(500).json({ error: err.message });
  } finally {
    if (tempPath && fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
  }
});

// GET /api/resume/history
router.get('/history', protect, async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id })
      .select('originalName jobDescription analysis.atsScore createdAt')
      .sort({ createdAt: -1 });
    res.json(resumes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/resume/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ error: 'Resume not found' });
    res.json(resume);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;