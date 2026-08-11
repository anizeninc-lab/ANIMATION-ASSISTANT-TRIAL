const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { spawn, exec } = require('child_process');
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

app.post('/api/update-project', (req, res) => {
    const { projectPath, scenes, settings } = req.body;
    const safePath = path.normalize(projectPath).replace(/^(\.\.(\/|\\|$))+/, '');
    const projectJsonPath = path.join(__dirname, '..', safePath, 'project.json');

    if (!fs.existsSync(projectJsonPath)) {
        return res.status(404).json({ error: "Project not found" });
    }

    const data = JSON.parse(fs.readFileSync(projectJsonPath, 'utf8'));
    if (scenes) data.scenes = scenes;
    if (settings) data.settings = { ...data.settings, ...settings };

    fs.writeFileSync(projectJsonPath, JSON.stringify(data, null, 2));
    res.json({ status: 'success' });
});

app.post('/api/export-colab', (req, res) => {
    const { projectPath } = req.body;
    const safePath = path.normalize(projectPath).replace(/^(\.\.(\/|\\|$))+/, '');
    const fullPath = path.join(__dirname, '..', safePath);
    const tarPath = path.join(fullPath, 'colab_project.tar.gz');

    console.log(`[Cloud] Packaging for Colab: ${fullPath}`);

    // Package project.json and any existing output for resume
    exec(`tar -czf "${tarPath}" -C "${fullPath}" project.json output/`, (err) => {
        if (err) return res.status(500).json({ error: "Packaging failed" });
        res.json({ status: 'success', downloadUrl: `/api/download?path=${encodeURIComponent(safePath + '/colab_project.tar.gz')}` });
    });
});

app.get('/api/download', (req, res) => {
    const filePath = req.query.path;
    const safePath = path.normalize(filePath).replace(/^(\.\.(\/|\\|$))+/, '');
    const fullPath = path.join(__dirname, '..', safePath);
    res.download(fullPath);
});

app.post('/api/run-project', (req, res) => {
    const { projectPath, preview, sceneId, quickFix } = req.body;
    const safePath = path.normalize(projectPath).replace(/^(\.\.(\/|\\|$))+/, '');
    const projectJsonPath = path.join(__dirname, '..', safePath, 'project.json');

    const args = [path.join(__dirname, '../src/engine.py'), projectJsonPath];
    if (sceneId) args.push('--scene', sceneId);
    if (quickFix) args.push('--quick-fix');

    const pythonCmd = process.env.PYTHON_PATH || 'python3';
    console.log(`[Engine] Executing: ${pythonCmd} ${args.join(' ')}`);

    const pythonProcess = spawn(pythonCmd, args);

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
                const projectDir = path.dirname(projectJsonPath);
                const srtPath = path.join(projectDir, 'subtitles.srt');
                generateSrt(data.scenes, srtPath);

                // Export Pack logic
                const dateStr = new Date().toISOString().split('T')[0];
                const exportDir = path.join(__dirname, '../exports', dateStr);
                if (fs.existsSync(exportDir)) {
                    const projectSlug = data.project.replace(/ /g, '_').toLowerCase();
                    const templateName = data.settings.name || 'generic';
                    const filenameBase = `${templateName}_${projectSlug}_v1`;

                    fs.copyFileSync(srtPath, path.join(exportDir, `${filenameBase}.srt`));
                    fs.writeFileSync(path.join(exportDir, `${filenameBase}.txt`),
                        data.scenes.map(s => s.audio_text).join('\n\n'));
                }
            } catch (e) {
                console.error("[Post-Process Error]", e);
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

// Live Nifty 50 Data State for Simulation/Real-Time Feeds
let liveNiftyPrice = 22135.50;
let trendDirection = 1; // 1 for up, -1 for down
let tickCount = 0;

app.get('/api/live-nifty', (req, res) => {
    // Simulate real-time market fluctuations (random walk)
    tickCount++;
    if (tickCount % 15 === 0) {
        // Occasionally flip the trend direction
        trendDirection = Math.random() > 0.5 ? 1 : -1;
    }

    const drift = trendDirection * (Math.random() * 2.5);
    const noise = (Math.random() - 0.5) * 1.5;
    liveNiftyPrice += drift + noise;

    // Keep Nifty within a realistic trading band
    if (liveNiftyPrice > 22400) liveNiftyPrice = 22350;
    if (liveNiftyPrice < 21800) liveNiftyPrice = 21900;

    // Calculate dynamic EMAs tracking the price with different lag coefficients
    const ema9 = liveNiftyPrice - trendDirection * 4 + (Math.random() - 0.5) * 0.5;
    const ema21 = liveNiftyPrice - trendDirection * 12 + (Math.random() - 0.5) * 0.8;
    const ema50 = liveNiftyPrice - trendDirection * 28 + (Math.random() - 0.5) * 1.2;

    // Volatility parameters
    const currentVolume = Math.floor(15000 + Math.random() * 25000);
    const volumeSma = 22000;
    const isVolumeSpike = currentVolume > (volumeSma * 1.5);

    // GEX map alignment based on trading ranges
    const baseStrike = Math.round(liveNiftyPrice / 100) * 100;
    const zeroGammaPivot = baseStrike;
    const majorCallWall = baseStrike + 100;
    const majorPutWall = baseStrike - 100;

    const regime = liveNiftyPrice >= zeroGammaPivot ? 'Net Positive' : 'Net Negative';

    res.json({
        timestamp: new Date().toISOString(),
        spotPrice: parseFloat(liveNiftyPrice.toFixed(2)),
        emas: {
            ema9: parseFloat(ema9.toFixed(2)),
            ema21: parseFloat(ema21.toFixed(2)),
            ema50: parseFloat(ema50.toFixed(2))
        },
        volume: {
            current: currentVolume,
            sma: volumeSma,
            isSpike: isVolumeSpike
        },
        gexMap: {
            zeroGammaPivot,
            majorCallWall,
            majorPutWall,
            regime
        }
    });
});

app.use('/output', express.static(PROJECTS_DIR));

const PORT = 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
