const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { composeVideo } = require('./composer');

const app = express();
app.use(cors());
app.use(express.json());

const PROJECTS_DIR = path.join(__dirname, '../output');
if (!fs.existsSync(PROJECTS_DIR)) fs.mkdirSync(PROJECTS_DIR);

app.post('/api/generate', async (req, res) => {
    const { script, style, aspectRatio, voice } = req.body;
    const jobId = uuidv4();
    const projectPath = path.join(PROJECTS_DIR, jobId);
    fs.mkdirSync(projectPath);

    console.log(`[Job ${jobId}] Starting production...`);

    try {
        // 1. Script Processing (Mocked for pilot)
        const scenes = [
            { id: 1, text: "Scene 1: Initial visual", dialogue: "Hello world" },
            { id: 2, text: "Scene 2: Ending visual", dialogue: "Goodbye world" }
        ];

        // 2. Storyboard & Video Generation (Mocked)
        const assetPaths = [];
        for (const scene of scenes) {
            const sceneFile = path.join(projectPath, `scene_${scene.id}.mp4`);
            fs.writeFileSync(sceneFile, Buffer.from("MOCK_VIDEO_DATA"));
            assetPaths.push(sceneFile);
        }

        // 3. Audio Generation (Mocked)
        const audioFile = path.join(projectPath, 'master_audio.mp3');
        fs.writeFileSync(audioFile, Buffer.from("MOCK_AUDIO_DATA"));

        // 4. Compositing
        const finalVideo = path.join(projectPath, 'final_render.mp4');
        await composeVideo(assetPaths, audioFile, finalVideo);

        res.json({
            jobId,
            status: "completed",
            videoUrl: `/output/${jobId}/final_render.mp4`
        });

    } catch (error) {
        console.error(`[Job ${jobId}] Error:`, error);
        res.status(500).json({ error: error.message });
    }
});

app.use('/output', express.static(PROJECTS_DIR));

const PORT = 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
