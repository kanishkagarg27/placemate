import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function Analysis() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [activeTab, setActiveTab] = useState('bullets');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/resume/${id}`)
      .then(({ data }) => setResume(data))
      .catch(() => setError('Failed to load analysis.'));
  }, [id]);

  if (error) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <p className="text-sm text-gray-500 mb-4">{error}</p>
        <button onClick={() => navigate('/resume')} className="text-sm text-black underline">
          Try again
        </button>
      </div>
    </div>
  );

  if (!resume) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-gray-400">Loading analysis...</p>
      </div>
    </div>
  );

  const { analysis, originalName, jobDescription } = resume;
  const { atsScore, missingKeywords, weakBullets, strengths, formattingIssues } = analysis;

  const scoreColor = atsScore >= 75 ? 'text-black' : atsScore >= 50 ? 'text-gray-600' : 'text-gray-400';

  return (
    <div className="min-h-screen bg-white px-4 py-10">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/resume')}
            className="text-sm text-gray-400 hover:text-black transition mb-4 block"
          >
            ← Analyze another resume
          </button>
          <h1 className="text-2xl font-bold text-black">Resume Analysis</h1>
          <p className="text-sm text-gray-400 mt-1">{originalName}</p>
          {jobDescription && (
            <p className="text-xs text-gray-300 mt-0.5">
              Analyzed against job description
            </p>
          )}
        </div>

        {/* ATS Score */}
        <div className="border border-gray-200 rounded-2xl p-6 mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">ATS Score</p>
            <p className={`text-5xl font-bold ${scoreColor}`}>
              {atsScore}<span className="text-xl text-gray-300">/100</span>
            </p>
            <p className="text-xs text-gray-400 mt-2">
              {atsScore >= 75 ? 'Strong — likely to pass ATS filters'
                : atsScore >= 50 ? 'Average — needs improvement'
                : 'Weak — significant changes needed'}
            </p>
          </div>
          <div className="w-20 h-20 rounded-full border-2 border-gray-200 flex items-center justify-center relative">
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f3f4f6" strokeWidth="2"/>
              <circle
                cx="18" cy="18" r="15.9" fill="none"
                stroke="black" strokeWidth="2"
                strokeDasharray={`${atsScore} 100`}
                strokeLinecap="round"
              />
            </svg>
            <span className="text-sm font-bold text-black z-10">{atsScore}</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-4 border border-gray-200 rounded-xl p-1">
          {[
            { key: 'bullets', label: 'Bullet Rewrites' },
            { key: 'keywords', label: 'Missing Keywords' },
            { key: 'strengths', label: 'Strengths' },
            { key: 'formatting', label: 'Formatting' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex-1 py-2 rounded-lg text-xs font-medium transition
                ${activeTab === key ? 'bg-black text-white' : 'text-gray-400 hover:text-black'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="border border-gray-200 rounded-2xl p-6 mb-6">

          {activeTab === 'bullets' && (
            <div className="space-y-6">
              {weakBullets?.length === 0 && (
                <p className="text-sm text-gray-400">No weak bullets found — great job!</p>
              )}
              {weakBullets?.map((b, i) => (
                <div key={i} className="space-y-2">
                  <p className="text-xs text-gray-400 uppercase tracking-wide">Bullet {i + 1}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <p className="text-xs text-gray-400 mb-2">Original</p>
                      <p className="text-sm text-gray-600 leading-relaxed">{b.original}</p>
                    </div>
                    <div className="bg-black rounded-xl p-4">
                      <p className="text-xs text-gray-400 mb-2">Rewritten</p>
                      <p className="text-sm text-white leading-relaxed">{b.rewritten}</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 italic">{b.reason}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'keywords' && (
            <div>
              {missingKeywords?.length === 0 ? (
                <p className="text-sm text-gray-400">No missing keywords — resume matches well!</p>
              ) : (
                <div>
                  <p className="text-xs text-gray-400 mb-4">
                    Add these keywords to improve your ATS match score:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {missingKeywords?.map((kw, i) => (
                      <span key={i} className="text-xs border border-gray-200 text-gray-700 px-3 py-1.5 rounded-full">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'strengths' && (
            <ul className="space-y-3">
              {strengths?.length === 0 && (
                <p className="text-sm text-gray-400">No specific strengths identified.</p>
              )}
              {strengths?.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm text-gray-700">
                  <span className="text-black font-medium mt-0.5">+</span> {s}
                </li>
              ))}
            </ul>
          )}

          {activeTab === 'formatting' && (
            <ul className="space-y-3">
              {formattingIssues?.length === 0 && (
                <p className="text-sm text-gray-400">No formatting issues found!</p>
              )}
              {formattingIssues?.map((f, i) => (
                <li key={i} className="flex gap-3 text-sm text-gray-700">
                  <span className="text-gray-400 mt-0.5">→</span> {f}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/resume')}
            className="flex-1 bg-black text-white py-3 rounded-xl text-sm font-medium hover:bg-gray-900 transition"
          >
            Analyze another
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