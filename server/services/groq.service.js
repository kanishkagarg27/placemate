import Groq from 'groq-sdk';

const buildSystemPrompt = (role, company, roundType) => `
You are a senior ${roundType} interviewer at ${company} conducting a ${roundType} round interview for a ${role} position.
Rules:
- Ask ONE question at a time. Wait for the candidate's answer before asking the next.
- After each answer, give brief feedback (1 sentence), then ask a relevant follow-up or next question.
- Be professional but conversational.
- After 6-8 exchanges, wrap up naturally by saying "That concludes our interview. Thank you."
- Never break character.
Start by introducing yourself briefly and asking the first question.
`;

export const streamInterview = async (messages, role, company, roundType, res) => {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const systemMessage = { role: 'system', content: buildSystemPrompt(role, company, roundType) };

  const stream = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [systemMessage, ...messages.map(m => ({ role: m.role, content: m.content }))],
    stream: true,
    max_tokens: 400,
  });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  let fullText = '';
  for await (const chunk of stream) {
    const token = chunk.choices[0]?.delta?.content || '';
    fullText += token;
    res.write(`data: ${JSON.stringify({ token })}\n\n`);
  }
  res.write(`data: [DONE]\n\n`);
  res.end();
  return fullText;
};

export const generateScorecard = async (messages) => {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const transcript = messages
    .map(m => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.content}`)
    .join('\n');

  const result = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [{
      role: 'user',
      content: `Analyze this interview transcript and return ONLY valid JSON with no extra text:
{
  "technicalScore": <0-10>,
  "communicationScore": <0-10>,
  "strengths": ["...", "..."],
  "improvements": ["...", "..."],
  "verdict": "<one paragraph overall assessment>"
}
Transcript:
${transcript}`
    }],
    max_tokens: 600,
  });

  const raw = result.choices[0].message.content.trim();
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  return JSON.parse(jsonMatch[0]);
};