'use client';
import { useState, useEffect } from 'react';

export default function Home() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  const [currentProjectPath, setCurrentProjectPath] = useState('projects/the-lazy-mouse');
  const [projectData, setProjectData] = useState<any>(null);
  const [status, setStatus] = useState('idle');
  const [logs, setLogs] = useState('');
  const [quickFix, setQuickFix] = useState(false);
  const [cloudMode, setCloudMode] = useState(false);
  const [savedScenes, setSavedScenes] = useState<any[]>([]);
  const [ideaQueue, setIdeaQueue] = useState<any[]>([]);
  const [exportPath, setExportPath] = useState('');

  // New Project Wizard State
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', story: '', template: 'kids_story' });

  useEffect(() => {
    fetchProject();
  }, []);

  const fetchProject = async (path = currentProjectPath) => {
    const resp = await fetch(`${API_URL}/api/project?path=${path}`);
    const data = await resp.json();
    setProjectData(data);
    setCurrentProjectPath(path);
  };

  const createProject = async () => {
    setStatus('processing');
    const resp = await fetch(`${API_URL}/api/create-project`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newProject.name,
        story: newProject.story,
        templateName: newProject.template
      })
    });
    const data = await resp.json();
    if (data.status === 'success') {
      setIsWizardOpen(false);
      await fetchProject(data.path);
    }
    setStatus('idle');
  };

  const runProject = async (sceneId: any = null) => {
    setStatus('processing');

    // Save current UI state to backend before running
    if (projectData) {
      await fetch(`${API_URL}/api/update-project`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectPath: currentProjectPath, scenes: projectData.scenes })
      });
    }

    if (cloudMode) {
      setLogs("Packaging for Cloud Mode...\n");
      const resp = await fetch(`${API_URL}/api/export-colab`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectPath: currentProjectPath })
      });
      const data = await resp.json();
      setLogs(logs + `Export Ready! Download here: ${API_URL}${data.downloadUrl}\nThen upload to Colab notebook.`);
      window.open(`${API_URL}${data.downloadUrl}`, '_blank');
      setStatus('completed');
      return;
    }

    setLogs(`Starting ${sceneId ? 'Scene ' + sceneId : 'Full'} Production...\n`);
    try {
      const resp = await fetch(`${API_URL}/api/run-project`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectPath: currentProjectPath,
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

  const openFolder = (path = currentProjectPath) => {
    fetch(`${API_URL}/api/open-folder`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectPath: path })
    });
  };

  const toggleApproval = (sceneId: number) => {
    const newScenes = [...projectData.scenes];
    const scene = newScenes.find(s => s.id === sceneId);
    scene.approved = !scene.approved;
    setProjectData({ ...projectData, scenes: newScenes });
  };

  const addToQueue = (idea: string) => {
    setIdeaQueue([...ideaQueue, { id: Date.now(), text: idea, status: 'queued' }]);
  };

  return (
    <main className="min-h-screen p-8 font-sans bg-slate-50 text-slate-900">
      <div className="max-w-6xl mx-auto flex gap-8">

        {/* Left: Workstation Controls */}
        <div className="flex-1 space-y-6">
          <header className="flex justify-between items-center">
            <h1 className="text-3xl font-extrabold tracking-tight">🎬 Animation Workstation</h1>
            <button
              onClick={() => setIsWizardOpen(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-700"
            >
              + New Project
            </button>
            <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-bold border border-blue-200">
              FREE TIER MODE
            </div>
          </header>

          {/* Video Preview */}
          <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-2xl relative flex items-center justify-center border-4 border-slate-200">
            {status === 'completed' ? (
              <video
                controls
                autoPlay
                className="w-full h-full"
                src={`${API_URL}/output/${currentProjectPath.split('/').pop()}/final_video.mp4`}
              />
            ) : (
              <p className="text-slate-500 italic">Result will appear here after render</p>
            )}
          </div>

          {/* Scene Timeline */}
          <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">📂 Scene Timeline</h3>
            <button onClick={() => fetchProject()} className="mb-4 text-xs bg-slate-100 px-2 py-1 rounded">Load Scenes</button>
            <div className="space-y-4">
              {projectData?.scenes.map((scene: any) => (
                <div key={scene.id} className="flex gap-4 p-4 bg-slate-50 rounded-lg border border-slate-100 group">
                  <div className="w-32 h-18 bg-slate-200 rounded-md flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <input className="bg-transparent font-bold border-none focus:ring-0 w-20" value={`Scene ${scene.id}`} readOnly />
                      {scene.quality_score && (
                         <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
                           SCORE: {scene.quality_score}
                         </span>
                      )}
                      {scene.approved && (
                         <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold uppercase">
                           Locked
                         </span>
                      )}
                    </div>
                    <textarea
                      className="w-full text-sm text-slate-600 bg-white p-2 rounded border border-slate-200"
                      value={scene.prompt}
                      onChange={(e) => {
                        const newScenes = [...projectData.scenes];
                        newScenes.find(s => s.id === scene.id).prompt = e.target.value;
                        setProjectData({ ...projectData, scenes: newScenes });
                      }}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => runProject(scene.id)}
                      className="bg-white border border-slate-300 px-4 py-2 rounded-md text-sm font-bold hover:bg-slate-100 shadow-sm"
                    >
                      🔄 Regenerate
                    </button>
                    <button
                      onClick={() => toggleApproval(scene.id)}
                      className={`px-4 py-1 rounded-md text-xs font-bold ${scene.approved ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                      {scene.approved ? '🔒 Locked' : '🔓 Approve'}
                    </button>
                    <button
                      onClick={() => setSavedScenes([...savedScenes, scene])}
                      className="bg-slate-100 text-slate-600 px-4 py-1 rounded-md text-xs font-bold hover:bg-slate-200"
                    >
                      💾 Archive
                    </button>
                  </div>
                </div>
              )) || <p className="text-slate-400 italic">Click 'Load Scenes' to view timeline</p>}
            </div>
          </section>
        </div>

        {/* Right: Sidebar & Logs */}
        <div className="w-96 space-y-6">
          <section className="bg-blue-600 text-white p-6 rounded-xl shadow-lg">
            <h3 className="font-bold mb-2 flex items-center gap-2">⚡ Quick Start</h3>
            <input
               onKeyDown={(e: any) => { if(e.key === 'Enter') { addToQueue(e.target.value); e.target.value = ''; }}}
               className="w-full p-2 rounded text-slate-900 text-sm"
               placeholder="Enter story idea..."
            />
            <div className="mt-4 space-y-2">
              {ideaQueue.map(item => (
                <div key={item.id} className="text-xs bg-blue-500/50 p-2 rounded flex justify-between">
                  <span className="truncate w-40">{item.text as string}</span>
                  <span className="opacity-70 italic">{item.status}</span>
                </div>
              ))}
            </div>
          </section>
          <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-bold mb-4">⚙️ Production Panel</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Quick Fix Mode</label>
                <input type="checkbox" checked={quickFix} onChange={e => setQuickFix(e.target.checked)} />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Cloud Mode (Colab)</label>
                <input type="checkbox" checked={cloudMode} onChange={e => setCloudMode(e.target.checked)} />
              </div>
              <button
                onClick={() => runProject()}
                disabled={status === 'processing'}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 shadow-lg disabled:bg-slate-300"
              >
                🚀 Start Full Render
              </button>
              <button onClick={() => openFolder()} className="w-full bg-slate-800 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-900 shadow-md">
                📂 Open Project Folder
              </button>
              <button onClick={() => openFolder('exports')} className="w-full bg-emerald-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-emerald-700 shadow-md">
                📤 Open Exports Gallery
              </button>
            </div>
          </section>

          <section className="bg-slate-900 text-slate-300 p-4 rounded-xl shadow-inner h-[400px] flex flex-col">
            <h3 className="text-xs font-bold uppercase tracking-widest mb-3 text-slate-500">Live Engine Logs</h3>
            <pre className="flex-1 overflow-y-auto text-xs font-mono text-emerald-400 scrollbar-hide">
              {logs || "> Waiting for job..."}
            </pre>
          </section>

          {/* Content Library */}
          <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-bold mb-4 flex items-center gap-2">✨ Saved Library</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
              {savedScenes.length > 0 ? savedScenes.map((s, i) => (
                <div key={i} className="text-xs p-2 bg-slate-50 rounded border border-slate-100 truncate cursor-pointer hover:bg-slate-100">
                  {s.prompt}
                </div>
              )) : <p className="text-xs text-slate-400">No scenes saved yet.</p>}
            </div>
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

      {/* New Project Modal */}
      {isWizardOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-8 max-w-lg w-full space-y-4 shadow-2xl">
            <h2 className="text-2xl font-bold">Create New Animation</h2>
            <div>
              <label className="block text-sm font-bold mb-1">Project Name</label>
              <input
                className="w-full p-2 border rounded-md"
                value={newProject.name}
                onChange={e => setNewProject({...newProject, name: e.target.value})}
                placeholder="e.g. My Awesome Video"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">Story Text</label>
              <textarea
                className="w-full p-2 border rounded-md h-32"
                value={newProject.story}
                onChange={e => setNewProject({...newProject, story: e.target.value})}
                placeholder="Paste your story here (line by line for scenes)..."
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">Template</label>
              <select
                className="w-full p-2 border rounded-md"
                value={newProject.template}
                onChange={e => setNewProject({...newProject, template: e.target.value})}
              >
                <option value="kids_story">Kids Story (16:9, Storybook Style)</option>
                <option value="shorts">Shorts (9:16, Cinematic/Punchy)</option>
              </select>
            </div>
            <div className="flex gap-4 pt-4">
              <button onClick={() => setIsWizardOpen(false)} className="flex-1 py-2 border rounded-lg font-bold hover:bg-slate-50">Cancel</button>
              <button onClick={createProject} className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700">Create</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
