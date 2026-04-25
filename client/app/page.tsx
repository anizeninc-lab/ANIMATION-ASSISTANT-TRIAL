'use client';
import { useState } from 'react';

export default function Home() {
  const [projectData, setProjectData] = useState(null);
  const [status, setStatus] = useState('idle');
  const [logs, setLogs] = useState('');
  const [quickFix, setQuickFix] = useState(false);

  const fetchProject = async () => {
    const resp = await fetch('http://localhost:5000/api/project?path=projects/the-lazy-mouse');
    const data = await resp.json();
    setProjectData(data);
  };

  const runProject = async (sceneId = null) => {
    setStatus('processing');
    setLogs(`Starting ${sceneId ? 'Scene ' + sceneId : 'Full'} Production...\n`);
    try {
      const resp = await fetch('http://localhost:5000/api/run-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectPath: 'projects/the-lazy-mouse',
          sceneId: sceneId,
          quickFix: quickFix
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

  const openFolder = () => {
    fetch('http://localhost:5000/api/open-folder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectPath: 'projects/the-lazy-mouse' })
    });
  };

  return (
    <main className="min-h-screen p-8 font-sans bg-slate-50 text-slate-900">
      <div className="max-w-6xl mx-auto flex gap-8">

        {/* Left: Workstation Controls */}
        <div className="flex-1 space-y-6">
          <header className="flex justify-between items-center">
            <h1 className="text-3xl font-extrabold tracking-tight">🎬 Animation Workstation</h1>
            <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-bold border border-blue-200">
              FREE TIER MODE
            </div>
          </header>

          {/* Video Preview */}
          <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-2xl relative flex items-center justify-center border-4 border-slate-200">
            <p className="text-slate-500">Video Preview Placeholder</p>
          </div>

          {/* Scene Timeline */}
          <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">📂 Scene Timeline</h3>
            <button onClick={fetchProject} className="mb-4 text-xs bg-slate-100 px-2 py-1 rounded">Load Scenes</button>
            <div className="space-y-4">
              {projectData?.scenes.map(scene => (
                <div key={scene.id} className="flex gap-4 p-4 bg-slate-50 rounded-lg border border-slate-100 group">
                  <div className="w-32 h-18 bg-slate-200 rounded-md flex-shrink-0" />
                  <div className="flex-1">
                    <input className="w-full bg-transparent font-bold mb-1 border-none focus:ring-0" value={`Scene ${scene.id}`} readOnly />
                    <textarea
                      className="w-full text-sm text-slate-600 bg-white p-2 rounded border border-slate-200"
                      defaultValue={scene.prompt}
                    />
                  </div>
                  <button
                    onClick={() => runProject(scene.id)}
                    className="self-center bg-white border border-slate-300 px-4 py-2 rounded-md text-sm font-bold hover:bg-slate-100 shadow-sm"
                  >
                    🔄 Regenerate
                  </button>
                </div>
              )) || <p className="text-slate-400 italic">Click 'Load Scenes' to view timeline</p>}
            </div>
          </section>
        </div>

        {/* Right: Sidebar & Logs */}
        <div className="w-96 space-y-6">
          <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-bold mb-4">⚙️ Production Panel</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Quick Fix Mode</label>
                <input type="checkbox" checked={quickFix} onChange={e => setQuickFix(e.target.checked)} />
              </div>
              <button
                onClick={() => runProject()}
                disabled={status === 'processing'}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 shadow-lg disabled:bg-slate-300"
              >
                🚀 Start Full Render
              </button>
              <button onClick={openFolder} className="w-full bg-slate-800 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-900 shadow-md">
                📂 Open Output Folder
              </button>
            </div>
          </section>

          <section className="bg-slate-900 text-slate-300 p-4 rounded-xl shadow-inner h-[400px] flex flex-col">
            <h3 className="text-xs font-bold uppercase tracking-widest mb-3 text-slate-500">Live Engine Logs</h3>
            <pre className="flex-1 overflow-y-auto text-xs font-mono text-emerald-400 scrollbar-hide">
              {logs || "> Waiting for job..."}
            </pre>
          </section>

          {/* Usage Dashboard */}
          <section className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
             <h4 className="text-xs font-bold text-amber-800 mb-2">📊 FREE USAGE STATUS</h4>
             <div className="flex justify-between text-xs text-amber-700">
                <span>Monthly Credits</span>
                <span className="font-bold">850 / 1000</span>
             </div>
             <div className="w-full bg-amber-200 h-2 rounded-full mt-1">
                <div className="bg-amber-600 h-full w-[85%] rounded-full" />
             </div>
          </section>
        </div>
      </div>
    </main>
  );
}
