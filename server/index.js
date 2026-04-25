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

app.post('/api/run-project', (req, res) => {
    const { projectPath, preview } = req.body;

    // Path validation to prevent traversal
    const safePath = path.normalize(projectPath).replace(/^(\.\.(\/|\\|$))+/, '');
    const configPath = path.join(__dirname, '..', safePath, 'config.yaml');
    const command = preview ? 'preview' : 'run';

    console.log(`[Engine] Triggering ${command} for ${configPath}`);

    const pythonProcess = spawn('python3', [
        path.join(__dirname, '../src/engine.py'),
        command,
        configPath
    ]);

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
