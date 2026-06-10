import mongoose from 'mongoose';

const interviewSessionSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role:      { type: String, required: true },
  company:   { type: String, required: true },
  roundType: { type: String, enum: ['hr', 'technical', 'managerial'], default: 'technical' },
  messages:  [{
    role:      { type: String, enum: ['assistant', 'user'] },
    content:   { type: String },
    timestamp: { type: Date, default: Date.now }
  }],
  scorecard: {
    technicalScore:     { type: Number },
    communicationScore: { type: Number },
    strengths:          [String],
    improvements:       [String],
    verdict:            { type: String }
  },
  duration:    { type: Number },
  completedAt: { type: Date },
}, { timestamps: true });

export default mongoose.model('InterviewSession', interviewSessionSchema);