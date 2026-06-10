import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const ScoreBar = ({ label, score }) => (
  <div className="mb-5">
    <div className="flex justify-between text-sm mb-2">
      <span className="text-gray-600 font-medium">{label}</span>
      <span className="text-black font-semibold">{score}<span className="text-gray-300">/10</span></span>
    </div>
    <div className="w-full bg-gray-100 rounded-full h-1.5">
      <div
        className="bg-black h-1.5 rounded-full transition-all duration-700"
        style={{ width: `${score * 10}%` }}
      />
    </div>
  </div>
);

export default function Scorecard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 20; // poll for up to 20 seconds

    const poll = async () => {
      try {
        const { data } = await api.get(`/interview/${id}`);
        setSession(data);

        if (!data.scorecard && attempts < maxAttempts) {
          attempts++;
          setTimeout(poll, 1000); // retry every second
        } else if (!data.scorecard) {
          setError('Scorecard generation timed out. Please try again.');
        }
      } catch (err) {
        setError('Failed to load scorecard.');
      }
    };

    poll();
  }, [id]);

  if (error) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <p className="text-sm text-gray-500 mb-4">{error}</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="text-sm text-black underline"
        >
          Back to dashboard
        </button>
      </div>
    </div>
  );

  if (!session?.scorecard) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-gray-400">Generating your scorecard...</p>
      </div>
    </div>
  );

  const { technicalScore, communicationScore, strengths, improvements, verdict } = session.scorecard;
  const avg = ((technicalScore + communicationScore) / 2).toFixed(1);

  return (
    <div className="min-h-screen bg-white px-4 py-10">
      <div className="max-w-xl mx-auto">

        <div className="mb-8">
          <p className="text-sm text-gray-400 mb-1 capitalize">
            {session.roundType} round · {session.company}
          </p>
          <h1 className="text-2xl font-bold text-black">Interview Complete</h1>
          <p className="text-sm text-gray-500 mt-1">{session.role}</p>
        </div>

        <div className="border border-gray-200 rounded-2xl p-6 mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Overall score</p>
            <p className="text-4xl font-bold text-black">{avg}<span className="text-lg text-gray-300">/10</span></p>
          </div>
          <div className="w-16 h-16 rounded-full border-2 border-black flex items-center justify-center">
            <span className="text-lg font-bold text-black">{avg}</span>
          </div>
        </div>

        <div className="border border-gray-200 rounded-2xl p-6 mb-4">
          <ScoreBar label="Technical" score={technicalScore} />
          <ScoreBar label="Communication" score={communicationScore} />
        </div>

        <div className="border border-gray-200 rounded-2xl p-6 mb-4">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">Verdict</p>
          <p className="text-sm text-gray-700 leading-relaxed">{verdict}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="border border-gray-200 rounded-2xl p-5">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Strengths</p>
            <ul className="space-y-2">
              {strengths?.map((s, i) => (
                <li key={i} className="text-sm text-gray-700 flex gap-2">
                  <span className="text-black mt-0.5">+</span> {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-gray-200 rounded-2xl p-5">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Improve</p>
            <ul className="space-y-2">
              {improvements?.map((imp, i) => (
                <li key={i} className="text-sm text-gray-700 flex gap-2">
                  <span className="text-black mt-0.5">↑</span> {imp}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => navigate('/interview')}
            className="flex-1 bg-black text-white py-3 rounded-xl text-sm font-medium hover:bg-gray-900 transition"
          >
            Practice again
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex-1 border border-gray-200 text-gray-700 py-3 rounded-xl text-sm font-medium hover:bg-gray-50 transition"
          >
            Dashboard
          </button>
        </div>

      </div>
    </div>
  );
}