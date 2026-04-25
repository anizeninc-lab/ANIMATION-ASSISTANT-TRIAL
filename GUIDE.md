# 🎬 AI Animation Studio: Full-Stack Setup Guide

Follow these steps to set up the complete AI Animation Studio on your local machine.

## 🛠️ 1. Global Requirements
- **Node.js**: Install the latest LTS version from [nodejs.org](https://nodejs.org/).
- **Python 3.10+**: Install from [python.org](https://python.org/).
- **FFmpeg**:
  - **Mac**: `brew install ffmpeg`
  - **Windows**: [Download](https://ffmpeg.org/download.html) and add `bin` to Path.
  - **Linux**: `sudo apt install ffmpeg`

## 🚀 2. Backend Setup (Server)
1. Open a terminal in the `server/` directory.
2. Run `npm install` to install dependencies.
3. Start the backend:
   ```bash
   node index.js
   ```
The server will run on `http://localhost:5000`.

## 💻 3. Frontend Setup (Client)
1. Open a new terminal in the `client/` directory.
2. Run `npm install`.
3. Start the development server:
   ```bash
   npm run dev
   ```
The dashboard will be available at `http://localhost:3000`.

---

## 🎬 4. Running the Pipeline

### Quick Start (Fastest)
1. Enter a story idea in the **⚡ Quick Start** box in the sidebar (e.g., "A robot learning to dance").
2. Press **Enter**. The system will auto-generate a project and start production.

### Detailed Workflow
1. Click **+ New Project** and enter your script.
2. Adjust prompts in the **📂 Scene Timeline**.
3. Enable **Quick Fix Mode** if you are regenerating specific scenes.
4. Click **🚀 Start Full Render**.

### Managing Exports
- Click **📤 Open Exports Gallery** to see your publish-ready files.
- Each export includes the `.mp4` video, a `.png` thumbnail, and `.srt` subtitles.

## ❓ Troubleshooting
- **CORS Errors**: Ensure the backend is running on port 5000.
- **FFmpeg errors**: Verify `ffmpeg -version` works in your command prompt.
- **Node dependencies**: If `npm install` fails, try `npm install --force`.

## 🛡️ Free-Tier Safety Guide
The studio is pre-configured to keep you within free usage limits:
1. **Quick Fix Mode**: Enable this to skip already generated scenes and save credits.
2. **Preview First**: Always run a 2-scene preview before starting a full render.
3. **Max Scenes**: Projects are capped at 5 scenes by default in `project.json`.
4. **Fallback System**: If an API fails or hits a limit, the engine automatically generates a lightweight placeholder to ensure the pipeline finishes.
