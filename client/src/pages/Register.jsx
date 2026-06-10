import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Logo = () => (
  <div className="inline-flex items-center gap-2.5">
    <div className="w-9 h-9 bg-black rounded-xl flex items-center justify-center flex-shrink-0">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="14" height="10" rx="1.5"/>
        <path d="M1 16h18"/>
        <path d="M7 14v2M13 14v2"/>
      </svg>
    </div>
    <span className="text-xl font-semibold text-black tracking-tight">PlaceMate</span>
  </div>
);

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    college: '', branch: '', gradYear: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/register', form);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: 'name',     label: 'Full name',       type: 'text',     placeholder: 'Kanishka Garg',     required: true },
    { key: 'email',    label: 'Email',            type: 'email',    placeholder: 'you@college.edu',   required: true },
    { key: 'password', label: 'Password',         type: 'password', placeholder: '••••••••',          required: true },
    { key: 'college',  label: 'College',          type: 'text',     placeholder: 'DTU, BITS, IIT...', required: false },
    { key: 'branch',   label: 'Branch',           type: 'text',     placeholder: 'CSE, ECE...',       required: false },
    { key: 'gradYear', label: 'Graduation year',  type: 'number',   placeholder: '2026',              required: false },
  ];

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">

        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <Logo />
          </div>
          <p className="text-sm text-gray-400">Your AI placement companion</p>
        </div>

        <div className="border border-gray-200 rounded-2xl p-7">
          <h2 className="text-base font-semibold text-black mb-5">Create account</h2>

          {error && (
            <div className="bg-gray-50 border border-gray-200 text-gray-600 text-sm px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map(({ key, label, type, placeholder, required }) => (
              <div key={key}>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-widest block mb-1.5">
                  {label}{' '}
                  {!required && <span className="normal-case text-gray-300">(optional)</span>}
                </label>
                <input
                  type={type}
                  placeholder={placeholder}
                  required={required}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-black placeholder-gray-300 focus:outline-none focus:border-black transition"
                  value={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.value })}
                />
              </div>
            ))}
            <button
              type="submit" disabled={loading}
              className="w-full bg-black text-white py-2.5 rounded-lg text-sm font-medium hover:bg-gray-900 disabled:opacity-40 transition mt-1"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-sm text-gray-400 mt-5 text-center">
          Have an account?{' '}
          <Link to="/login" className="text-black font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}