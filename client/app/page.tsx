'use client';
import { useState } from 'react';

export default function Home() {
  const [script, setScript] = useState('');
  const [status, setStatus] = useState('idle');
  const [videoUrl, setVideoUrl] = useState('');

  const generateVideo = async () => {
    setStatus('processing');
    try {
      const resp = await fetch('http://localhost:5000/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script, style: '2d_cartoon', aspectRatio: '9:16', voice: 'male' })
      });
      const data = await resp.json();
      setVideoUrl(`http://localhost:5000${data.videoUrl}`);
      setStatus('completed');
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

        <button
          onClick={generateVideo}
          disabled={status === 'processing'}
          className="w-full bg-blue-600 text-white py-3 rounded-md font-bold hover:bg-blue-700 disabled:bg-blue-300"
        >
          {status === 'processing' ? '⚙️ Generating...' : '🚀 Generate Video'}
        </button>
      </div>

      {status === 'completed' && (
        <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-lg max-w-2xl">
          <p className="font-bold text-green-700 mb-2">✅ Video Generated Successfully!</p>
          <a
            href={videoUrl}
            download
            className="inline-block bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700"
          >
            📥 Download Final Video
          </a>
        </div>
      )}
    </main>
  );
}
