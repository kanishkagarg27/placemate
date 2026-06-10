import mongoose from 'mongoose';

const intelReportSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company:   { type: String, required: true },
  role:      { type: String, required: true },
  data: {
    overview:        { type: String },
    techStack:       [String],
    interviewRounds: [String],
    typicalQuestions:[String],
    salaryRange:     { type: String },
    difficultyRating:{ type: Number },
    prepChecklist:   [String],
  },
  cachedAt: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('IntelReport', intelReportSchema);