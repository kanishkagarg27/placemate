import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const COMPANIES = [
  'Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys',
  'Wipro', 'Flipkart', 'Zomato', 'Swiggy', 'Paytm',
  'PhonePe', 'Razorpay', 'Atlassian', 'Oracle', 'IBM',
];

const ROLES = [
  'Software Engineer', 'Frontend Developer', 'Backend Developer',
  'Full Stack Developer', 'Data Analyst', 'Product Manager',
  'DevOps Engineer', 'Data Scientist',
];

export default function Search() {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [customCompany, setCustomCompany] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSearch = async () => {
    const finalCompany = company === 'Other' ? customCompany : company;
    if (!finalCompany || !role) {
      setError('Please select both a company and a role.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/intel/search', {
        company: finalCompany,
        role,
      });
      navigate(`/intel/${data.reportId}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Search failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-gray-400 hover:text-black transition mb-6 block"
          >
            ← Back to dashboard
          </button>
          <h1 className="text-2xl font-bold text-black">Company Intel</h1>
          <p className="text-sm text-gray-400 mt-1">
            Research any company before your interview — rounds, questions, salary, prep checklist.
          </p>
        </div>

        <div className="border border-gray-200 rounded-2xl p-8 space-y-6">

          <div>
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-2">
              Company
            </label>
            <select
              value={company}
              onChange={e => { setCompany(e.target.value); setCustomCompany(''); }}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-black focus:outline-none focus:border-black transition bg-white"
            >
              <option value="">Select a company</option>
              {COMPANIES.map(c => <option key={c} value={c}>{c}</option>)}
              <option value="Other">Other (type below)</option>
            </select>
            {company === 'Other' && (
              <input
                type="text"
                placeholder="Type company name..."
                value={customCompany}
                onChange={e => setCustomCompany(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-black mt-2 focus:outline-none focus:border-black transition"
              />
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-2">
              Role
            </label>
            <select
              value={role}
              onChange={e => setRole(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-black focus:outline-none focus:border-black transition bg-white"
            >
              <option value="">Select a role</option>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          {error && (
            <p className="text-sm text-gray-500 bg-gray-50 border border-gray-200 px-4 py-3 rounded-lg">
              {error}
            </p>
          )}

          <button
            onClick={handleSearch}
            disabled={loading}
            className="w-full bg-black text-white py-3 rounded-lg text-sm font-medium hover:bg-gray-900 disabled:opacity-40 transition"
          >
            {loading ? 'Researching...' : 'Get Intel →'}
          </button>
        </div>
      </div>
    </div>
  );
}