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
1. Navigate to the dashboard at `http://localhost:3000`.
2. Paste your script into the text area.
3. Select your preferred style (Cartoon, Anime, etc.) and aspect ratio.
4. Click **🚀 Generate Video**.
5. Once complete, click the **Download** button to save your MP4.

## ❓ Troubleshooting
- **CORS Errors**: Ensure the backend is running on port 5000.
- **FFmpeg errors**: Verify `ffmpeg -version` works in your command prompt.
- **Node dependencies**: If `npm install` fails, try `npm install --force`.
