import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Upload() {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState('');
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();
  const navigate = useNavigate();

  const handleFile = (f) => {
    if (f?.type !== 'application/pdf') {
      setError('Only PDF files are supported.');
      return;
    }
    setFile(f);
    setError('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async () => {
    if (!file) { setError('Please upload a PDF resume.'); return; }
    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('jobDescription', jd);

      const user = JSON.parse(localStorage.getItem('user'));
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/resume/analyze`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${user.token}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      navigate(`/resume/${data.resumeId}`);
    } catch (err) {
      setError(err.message || 'Analysis failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-lg">

        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-gray-400 hover:text-black transition mb-6 block"
          >
            ← Back to dashboard
          </button>
          <h1 className="text-2xl font-bold text-black">Resume Analyzer</h1>
          <p className="text-sm text-gray-400 mt-1">
            Upload your resume and optionally paste a job description for a targeted analysis.
          </p>
        </div>

        <div className="border border-gray-200 rounded-2xl p-8 space-y-6">

          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition
              ${dragging ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-400'}`}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={e => handleFile(e.target.files[0])}
            />
            {file ? (
              <div>
                <p className="text-sm font-medium text-black">{file.name}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {(file.size / 1024).toFixed(1)} KB · PDF
                </p>
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-500">
                  Drag and drop your resume here
                </p>
                <p className="text-xs text-gray-300 mt-1">or click to browse · PDF only · max 5MB</p>
              </div>
            )}
          </div>

          {/* JD input */}
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-2">
              Job Description <span className="normal-case text-gray-300">(optional but recommended)</span>
            </label>
            <textarea
              value={jd}
              onChange={e => setJd(e.target.value)}
              placeholder="Paste the job description here for a targeted ATS analysis and keyword matching..."
              rows={5}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm text-black placeholder-gray-300 focus:outline-none focus:border-black transition resize-none"
            />
          </div>

          {error && (
            <p className="text-sm text-gray-500 bg-gray-50 border border-gray-200 px-4 py-3 rounded-lg">
              {error}
            </p>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading || !file}
            className="w-full bg-black text-white py-3 rounded-lg text-sm font-medium hover:bg-gray-900 disabled:opacity-40 transition"
          >
            {loading ? 'Analyzing resume...' : 'Analyze Resume →'}
          </button>
        </div>
      </div>
    </div>
  );
}