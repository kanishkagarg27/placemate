import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cloudinaryUrl: { type: String, required: true },
  publicId:     { type: String, required: true },
  originalName: { type: String },
  jobDescription: { type: String, default: '' },
  analysis: {
    atsScore:       { type: Number },
    missingKeywords: [String],
    weakBullets:    [{
      original:  String,
      rewritten: String,
      reason:    String,
    }],
    strengths:        [String],
    formattingIssues: [String],
  },
}, { timestamps: true });

export default mongoose.model('Resume', resumeSchema);