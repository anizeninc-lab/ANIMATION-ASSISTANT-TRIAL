'use client';
import { useState } from 'react';

export default function Home() {
  const [script, setScript] = useState('');
  const [status, setStatus] = useState('idle');
  const [logs, setLogs] = useState('');
  const [isPreview, setIsPreview] = useState(false);

  const runProject = async () => {
    setStatus('processing');
    setLogs('Initializing production engine...\n');
    try {
      const resp = await fetch('http://localhost:5000/api/run-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectPath: 'projects/the-lazy-mouse',
          preview: isPreview
        })
      });
      const data = await resp.json();
      if (data.status === 'success') {
        setLogs(data.logs);
        setStatus('completed');
      } else {
        setStatus('error');
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <main className="min-h-screen p-8 font-sans bg-gray-50 text-gray-900">
      <h1 className="text-3xl font-bold mb-6">🎬 AI Animation Studio</h1>

      <div className="max-w-2xl bg-white p-6 rounded-lg shadow-sm border">
        <label className="block mb-2 font-medium">Paste your script (English/Hinglish):</label>
        <textarea
          className="w-full h-40 p-3 border rounded-md mb-4 focus:ring-2 focus:ring-blue-500"
          value={script}
          onChange={(e) => setScript(e.target.value)}
          placeholder="One day, a tiny mouse decided to stay lazy forever..."
        />

        <div className="flex gap-4 mb-6">
          <select className="p-2 border rounded-md">
            <option>2D Cartoon</option>
            <option>Anime</option>
            <option>Realistic</option>
          </select>
          <select className="p-2 border rounded-md">
            <option>9:16 (Vertical)</option>
            <option>16:9 (Horizontal)</option>
          </select>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <input
            type="checkbox"
            id="preview"
            checked={isPreview}
            onChange={(e) => setIsPreview(e.target.checked)}
          />
          <label htmlFor="preview">Preview Mode (First 2 scenes only)</label>
        </div>

        <button
          onClick={runProject}
          disabled={status === 'processing'}
          className="w-full bg-blue-600 text-white py-3 rounded-md font-bold hover:bg-blue-700 disabled:bg-blue-300"
        >
          {status === 'processing' ? '⚙️ Processing Engine...' : '🚀 Run Animation Engine'}
        </button>
      </div>

      <div className="mt-8 max-w-2xl">
        <h3 className="font-bold mb-2">Live Production Logs</h3>
        <pre className="bg-black text-green-400 p-4 rounded-md overflow-x-auto h-64 text-sm font-mono border border-gray-700 shadow-inner">
          {logs || "Waiting for job start..."}
        </pre>
      </div>

      {status === 'completed' && (
        <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-lg max-w-2xl flex justify-between items-center">
          <div>
            <p className="font-bold text-green-700">✅ Production Successful!</p>
            <p className="text-sm text-green-600 italic">Outputs saved to: /projects/the-lazy-mouse/</p>
          </div>
          <button className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-900 transition-colors">
            📂 Open Project Folder
          </button>
        </div>
      )}
    </main>
  );
}
