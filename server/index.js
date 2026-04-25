const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { spawn } = require('child_process');
const { composeVideo } = require('./composer');
const { generateSrt } = require('./srt_utils');

const app = express();
app.use(cors());
app.use(express.json());

const PROJECTS_DIR = path.join(__dirname, '../projects');
const TEMPLATES_DIR = path.join(__dirname, '../templates');
if (!fs.existsSync(PROJECTS_DIR)) fs.mkdirSync(PROJECTS_DIR);

app.get('/api/templates', (req, res) => {
    const templates = fs.readdirSync(TEMPLATES_DIR)
        .filter(f => f.endsWith('.json'))
        .map(f => JSON.parse(fs.readFileSync(path.join(TEMPLATES_DIR, f), 'utf8')));
    res.json(templates);
});

app.post('/api/create-project', (req, res) => {
    const { name, story, templateName } = req.body;
    const projectDir = path.join(PROJECTS_DIR, name);
    if (fs.existsSync(projectDir)) return res.status(400).json({ error: "Project already exists" });

    fs.mkdirSync(projectDir);
    const template = JSON.parse(fs.readFileSync(path.join(TEMPLATES_DIR, `${templateName}.json`), 'utf8'));

    // Basic story-to-scene split (line by line, max 5)
    const scenes = story.split('\n').filter(l => l.trim()).slice(0, 5).map((line, idx) => ({
        id: idx + 1,
        prompt: line.trim(),
        duration: template.settings.max_duration_per_scene,
        audio_text: line.trim()
    }));

    const projectJson = {
        project: name,
        settings: { ...template.settings, prompt_pack: template.prompt_pack, base_style: template.base_style },
        scenes
    };

    fs.writeFileSync(path.join(projectDir, 'project.json'), JSON.stringify(projectJson, null, 2));
    res.json({ status: 'success', path: `projects/${name}` });
});

app.get('/api/project', (req, res) => {
    const projectPath = req.query.path;
    const safePath = path.normalize(projectPath).replace(/^(\.\.(\/|\\|$))+/, '');
    const projectJsonPath = path.join(__dirname, '..', safePath, 'project.json');

    if (!fs.existsSync(projectJsonPath)) {
        return res.status(404).json({ error: "Project not found" });
    }

    const data = JSON.parse(fs.readFileSync(projectJsonPath, 'utf8'));
    res.json(data);
});

app.post('/api/open-folder', (req, res) => {
    const { projectPath } = req.body;
    const safePath = path.normalize(projectPath).replace(/^(\.\.(\/|\\|$))+/, '');
    const fullPath = path.join(__dirname, '..', safePath);

    console.log(`[UX] Opening folder: ${fullPath}`);
    // Platform specific folder opening
    const cmd = process.platform === 'win32' ? 'explorer' : 'open';
    spawn(cmd, [fullPath]);
    res.json({ status: 'success' });
});

app.post('/api/run-project', (req, res) => {
    const { projectPath, preview, sceneId, quickFix } = req.body;
    const safePath = path.normalize(projectPath).replace(/^(\.\.(\/|\\|$))+/, '');
    const projectJsonPath = path.join(__dirname, '..', safePath, 'project.json');

    const args = [path.join(__dirname, '../src/engine.py'), projectJsonPath];
    if (sceneId) args.push('--scene', sceneId);
    if (quickFix) args.push('--quick-fix');

    console.log(`[Engine] Executing: python3 ${args.join(' ')}`);

    const pythonProcess = spawn('python3', args);

    let output = '';
    pythonProcess.stdout.on('data', (data) => {
        const line = data.toString();
        output += line;
        console.log(`[Python] ${line.trim()}`);
    });

    pythonProcess.stderr.on('data', (data) => {
        const line = data.toString();
        output += line;
        console.error(`[Python Error] ${line.trim()}`);
    });

    pythonProcess.on('close', (code) => {
        if (code === 0) {
            // After successful engine run, generate SRT if project.json exists
            try {
                const data = JSON.parse(fs.readFileSync(projectJsonPath, 'utf8'));
                const srtPath = path.join(path.dirname(projectJsonPath), 'subtitles.srt');
                generateSrt(data.scenes, srtPath);
            } catch (e) {
                console.error("[SRT Error]", e);
            }
            res.json({ status: 'success', logs: output });
        } else {
            res.status(500).json({ status: 'error', code });
        }
    });
});

app.post('/api/generate', async (req, res) => {
    // Legacy endpoint (Mocked)
    res.json({ status: "deprecated", message: "Use /api/run-project" });
});

app.use('/output', express.static(PROJECTS_DIR));

const PORT = 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
