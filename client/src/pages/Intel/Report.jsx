import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function Report() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/intel/${id}`)
      .then(({ data }) => setReport(data))
      .catch(() => setError('Failed to load report.'));
  }, [id]);

  if (error) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <p className="text-sm text-gray-500 mb-4">{error}</p>
        <button onClick={() => navigate('/intel')} className="text-sm text-black underline">
          Try again
        </button>
      </div>
    </div>
  );

  if (!report) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-gray-400">Loading intel report...</p>
      </div>
    </div>
  );

  const { data, company, role } = report;
  const tabs = [
    { key: 'overview',   label: 'Overview' },
    { key: 'rounds',     label: 'Rounds' },
    { key: 'questions',  label: 'Questions' },
    { key: 'checklist',  label: 'Prep Checklist' },
  ];

  return (
    <div className="min-h-screen bg-white px-4 py-10">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/intel')}
            className="text-sm text-gray-400 hover:text-black transition mb-4 block"
          >
            ← Search again
          </button>
          <h1 className="text-2xl font-bold text-black capitalize">{company}</h1>
          <p className="text-sm text-gray-400 mt-1 capitalize">{role}</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="border border-gray-200 rounded-2xl p-5">
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Salary Range</p>
            <p className="text-lg font-semibold text-black">{data.salaryRange || 'N/A'}</p>
          </div>
          <div className="border border-gray-200 rounded-2xl p-5">
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Difficulty</p>
            <div className="flex gap-1 mt-1">
              {[1,2,3,4,5].map(n => (
                <div
                  key={n}
                  className={`w-6 h-2 rounded-full ${n <= data.difficultyRating ? 'bg-black' : 'bg-gray-100'}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Tech stack */}
        {data.techStack?.length > 0 && (
          <div className="border border-gray-200 rounded-2xl p-5 mb-4">
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">Tech Stack</p>
            <div className="flex flex-wrap gap-2">
              {data.techStack.map((tech, i) => (
                <span key={i} className="text-xs border border-gray-200 text-gray-700 px-3 py-1.5 rounded-full">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-4 border border-gray-200 rounded-xl p-1">
          {tabs.map(({ key, label }) => (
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

          {activeTab === 'overview' && (
            <p className="text-sm text-gray-700 leading-relaxed">{data.overview}</p>
          )}

          {activeTab === 'rounds' && (
            <ul className="space-y-3">
              {data.interviewRounds?.map((round, i) => (
                <li key={i} className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-black text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-sm text-gray-700">{round}</p>
                </li>
              ))}
            </ul>
          )}

          {activeTab === 'questions' && (
            <ul className="space-y-4">
              {data.typicalQuestions?.map((q, i) => (
                <li key={i} className="flex gap-3">
                  <span className="text-gray-300 text-sm mt-0.5">Q{i + 1}</span>
                  <p className="text-sm text-gray-700">{q}</p>
                </li>
              ))}
            </ul>
          )}

          {activeTab === 'checklist' && (
            <ul className="space-y-3">
              {data.prepChecklist?.map((item, i) => (
                <li key={i} className="flex gap-3 text-sm text-gray-700">
                  <span className="text-black mt-0.5">☐</span> {item}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Practice with this company */}
        <div className="border border-gray-200 rounded-2xl p-5 mb-6">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">Practice with this intel</p>
          <button
            onClick={() => navigate('/interview')}
            className="w-full border border-gray-200 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 hover:border-gray-400 transition"
          >
            Start a mock interview →
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/intel')}
            className="flex-1 bg-black text-white py-3 rounded-xl text-sm font-medium hover:bg-gray-900 transition"
          >
            Search another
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