import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const ROLES = [
  'Software Engineer', 'Frontend Developer', 'Backend Developer',
  'Full Stack Developer', 'Data Analyst', 'Product Manager',
];
const COMPANIES = [
  'Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys',
  'Wipro', 'Flipkart', 'Zomato', 'Swiggy', 'Other',
];
const ROUNDS = [
  { value: 'technical',  label: 'Technical' },
  { value: 'hr',         label: 'HR' },
  { value: 'managerial', label: 'Managerial' },
];

export default function Setup() {
  const [form, setForm] = useState({ role: '', company: '', roundType: 'technical' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleStart = async () => {
    if (!form.role || !form.company) {
      setError('Please select both a role and a company.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/interview/start', form);
      navigate(`/interview/${data.sessionId}`);
    } catch (err) {
      setError('Failed to start session. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-gray-400 hover:text-black transition mb-6 block"
          >
            ← Back to dashboard
          </button>
          <h1 className="text-2xl font-bold text-black">Mock Interview</h1>
          <p className="text-sm text-gray-400 mt-1">
            Configure your session and the AI interviewer will take it from there.
          </p>
        </div>

        <div className="border border-gray-200 rounded-2xl p-8 space-y-6">

          {/* Role */}
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-2">
              Role
            </label>
            <select
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-black focus:outline-none focus:border-black transition bg-white"
            >
              <option value="">Select a role</option>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          {/* Company */}
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-2">
              Company
            </label>
            <select
              value={form.company}
              onChange={e => setForm({ ...form, company: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-black focus:outline-none focus:border-black transition bg-white"
            >
              <option value="">Select a company</option>
              {COMPANIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Round type */}
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-2">
              Round type
            </label>
            <div className="flex gap-2">
              {ROUNDS.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setForm({ ...form, roundType: value })}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition
                    ${form.roundType === value
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-gray-500 bg-gray-50 border border-gray-200 px-4 py-3 rounded-lg">
              {error}
            </p>
          )}

          <button
            onClick={handleStart}
            disabled={loading}
            className="w-full bg-black text-white py-3 rounded-lg text-sm font-medium hover:bg-gray-900 disabled:opacity-40 transition"
          >
            {loading ? 'Starting session...' : 'Start Interview →'}
          </button>
        </div>
      </div>
    </div>
  );
}