import dotenv from 'dotenv';
dotenv.config();
import Groq from 'groq-sdk';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const PDFParser = require('pdf2json');

const extractPdfText = (pdfBuffer) => {
  return new Promise((resolve, reject) => {
    const parser = new PDFParser();
    parser.on('pdfParser_dataReady', (data) => {
      try {
        const text = data.Pages
          .flatMap(page => page.Texts)
          .map(t => {
            try {
              return decodeURIComponent(t.R.map(r => r.T).join(''));
            } catch {
              return t.R.map(r => r.T).join('');
            }
          })
          .join(' ');
        resolve(text);
      } catch (err) {
        reject(err);
      }
    });
    parser.on('pdfParser_dataError', reject);
    parser.parseBuffer(pdfBuffer);
  });
};

export const analyzeResume = async (pdfBuffer, jobDescription = '') => {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const resumeText = await extractPdfText(pdfBuffer);

  const prompt = jobDescription
    ? `Analyze this resume for the role: "${jobDescription}".
       Return ONLY valid JSON with no extra text, no markdown, no backticks:
       {
         "atsScore": <number 0-100>,
         "missingKeywords": ["keyword1", "keyword2"],
         "weakBullets": [
           { "original": "...", "rewritten": "...", "reason": "..." }
         ],
         "strengths": ["strength1", "strength2"],
         "formattingIssues": ["issue1"]
       }
       Resume text: ${resumeText}`
    : `Do a general ATS analysis of this resume.
       Return ONLY valid JSON with no extra text, no markdown, no backticks:
       {
         "atsScore": <number 0-100>,
         "missingKeywords": [],
         "weakBullets": [
           { "original": "...", "rewritten": "...", "reason": "..." }
         ],
         "strengths": ["strength1", "strength2"],
         "formattingIssues": ["issue1"]
       }
       Resume text: ${resumeText}`;

  const result = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 1500,
  });

  const raw = result.choices[0].message.content.trim();
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Invalid JSON response');
  return JSON.parse(jsonMatch[0]);
};