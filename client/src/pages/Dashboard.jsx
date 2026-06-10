import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../services/api';

const Logo = () => (
  <div className="inline-flex items-center gap-2.5">
    <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center flex-shrink-0">
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="14" height="10" rx="1.5"/>
        <path d="M1 16h18"/>
        <path d="M7 14v2M13 14v2"/>
      </svg>
    </div>
    <span className="text-lg font-semibold text-black tracking-tight">PlaceMate</span>
  </div>
);

const features = [
  {
    title: 'Mock Interview',
    desc: 'Practice with a role-aware AI interviewer. Get a detailed scorecard after every session.',
    tag: 'AI · Voice + Text',
    path: '/interview',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 2a4 4 0 014 4v4a4 4 0 01-8 0V6a4 4 0 014-4z"/>
        <path d="M4 10a6 6 0 0012 0"/>
        <line x1="10" y1="16" x2="10" y2="19"/>
        <line x1="7" y1="19" x2="13" y2="19"/>
      </svg>
    ),
  },
  {
    title: 'Resume Analyzer',
    desc: 'Upload your resume and a job description. Get ATS score, keyword gaps, and rewritten bullets.',
    tag: 'AI · PDF',
    path: '/resume',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 2h8l4 4v12a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1z"/>
        <path d="M12 2v4h4"/>
        <line x1="6" y1="9" x2="14" y2="9"/>
        <line x1="6" y1="12" x2="14" y2="12"/>
        <line x1="6" y1="15" x2="10" y2="15"/>
      </svg>
    ),
  },
  {
    title: 'Company Intel',
    desc: 'Research any company before your interview. Rounds, questions, salary, prep checklist.',
    tag: 'AI · Live data',
    path: '/intel',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="10" cy="10" r="8"/>
        <line x1="2" y1="10" x2="18" y2="10"/>
        <path d="M10 2a14 14 0 010 16M10 2a14 14 0 000 16"/>
      </svg>
    ),
  },
];

const timeAgo = (date) => {
  const diff = Math.floor((new Date() - new Date(date)) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const [intRes, resRes] = await Promise.all([
          api.get('/interview/history'),
          api.get('/resume/history'),
        ]);
        setInterviews(intRes.data.slice(0, 5));
        setResumes(resRes.data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setHistoryLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="min-h-screen bg-white">

      {/* Navbar */}
      <div className="border-b border-gray-100 px-8 py-4 flex justify-between items-center">
        <Logo />
        <div className="flex items-center gap-6">
          <span className="text-sm text-gray-400 hidden sm:block">{user?.email}</span>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="text-sm text-black border border-gray-200 px-4 py-1.5 rounded-lg hover:bg-gray-50 transition"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="px-8 max-w-4xl mx-auto">

        {/* Hero */}
        <div className="pt-10 pb-6">
          <p className="text-sm text-gray-400 mb-1">Welcome back</p>
          <h1 className="text-3xl font-semibold text-black tracking-tight">{user?.name}</h1>
          {user?.college && (
            <p className="text-sm text-gray-400 mt-1">
              {user.college}
              {user.branch ? ` · ${user.branch}` : ''}
              {user.gradYear ? ` · ${user.gradYear}` : ''}
            </p>
          )}
        </div>

        {/* Feature cards */}
        <div className="mb-10">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-4">Tools</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {features.map(({ title, desc, tag, path, icon }) => (
              <div
                key={title}
                onClick={() => navigate(path)}
                className="border border-gray-200 rounded-2xl p-6 cursor-pointer hover:border-black hover:shadow-sm transition group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-600 group-hover:bg-black group-hover:text-white transition">
                    {icon}
                  </div>
                  <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-md">{tag}</span>
                </div>
                <h2 className="text-sm font-semibold text-black mb-1.5">{title}</h2>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                <div className="mt-4 text-xs text-gray-400 font-medium group-hover:text-black transition">
                  Open →
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* History */}
        <div className="pb-12">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-4">Recent activity</p>

          {historyLoading ? (
            <div className="flex items-center gap-2 text-sm text-gray-400 py-4">
              <div className="w-4 h-4 border border-gray-300 border-t-black rounded-full animate-spin" />
              Loading history...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Interview history */}
              <div className="border border-gray-200 rounded-2xl p-5">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-sm font-semibold text-black">Interviews</p>
                  <button
                    onClick={() => navigate('/interview')}
                    className="text-xs text-gray-400 hover:text-black transition"
                  >
                    + New
                  </button>
                </div>
                {interviews.length === 0 ? (
                  <p className="text-sm text-gray-300">No interviews yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {interviews.map((s) => (
                      <li
                        key={s._id}
                        onClick={() => s.scorecard && navigate(`/interview/${s._id}/scorecard`)}
                        className={`flex justify-between items-start gap-2 ${s.scorecard ? 'cursor-pointer group' : ''}`}
                      >
                        <div>
                          <p className="text-sm text-black group-hover:underline">
                            {s.role}
                            <span className="text-gray-400"> at </span>
                            {s.company}
                          </p>
                          <p className="text-xs text-gray-400 capitalize mt-0.5">
                            {s.roundType} round
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          {s.scorecard ? (
                            <span className="text-xs font-medium text-black">
                              {((s.scorecard.technicalScore + s.scorecard.communicationScore) / 2).toFixed(1)}/10
                            </span>
                          ) : (
                            <span className="text-xs text-gray-300">incomplete</span>
                          )}
                          <p className="text-xs text-gray-300 mt-0.5">{timeAgo(s.createdAt)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Resume history */}
              <div className="border border-gray-200 rounded-2xl p-5">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-sm font-semibold text-black">Resumes</p>
                  <button
                    onClick={() => navigate('/resume')}
                    className="text-xs text-gray-400 hover:text-black transition"
                  >
                    + New
                  </button>
                </div>
                {resumes.length === 0 ? (
                  <p className="text-sm text-gray-300">No resumes analyzed yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {resumes.map((r) => (
                      <li
                        key={r._id}
                        onClick={() => navigate(`/resume/${r._id}`)}
                        className="flex justify-between items-start gap-2 cursor-pointer group"
                      >
                        <div>
                          <p className="text-sm text-black group-hover:underline truncate max-w-[180px]">
                            {r.originalName}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {r.jobDescription ? 'Targeted analysis' : 'General analysis'}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className="text-xs font-medium text-black">
                            {r.analysis?.atsScore}/100
                          </span>
                          <p className="text-xs text-gray-300 mt-0.5">{timeAgo(r.createdAt)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
}