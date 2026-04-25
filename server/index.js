const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { spawn } = require('child_process');
const { composeVideo } = require('./composer');

const app = express();
app.use(cors());
app.use(express.json());

const PROJECTS_DIR = path.join(__dirname, '../output');
if (!fs.existsSync(PROJECTS_DIR)) fs.mkdirSync(PROJECTS_DIR);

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
