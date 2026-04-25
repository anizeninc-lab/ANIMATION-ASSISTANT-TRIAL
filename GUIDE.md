# 🎬 AI Animation Studio: Beginner's Guide

Welcome! This guide will help you set up and run your own local AI Animation Studio.

## 🛠️ 1. Initial Setup

### Install Python & Libraries
1. Install **Python 3.10+** from [python.org](https://www.python.org/).
2. Open your terminal or command prompt and run:
   ```bash
   pip install -r requirements.txt
   ```

### Install FFmpeg
The engine uses **FFmpeg** to stitch video and audio together.
- **Windows**: [Download here](https://ffmpeg.org/download.html), unzip, and add the `bin` folder to your Path.
- **Mac**: `brew install ffmpeg`
- **Linux**: `sudo apt install ffmpeg`

**Verify FFmpeg**: Run `ffmpeg -version` in your terminal. You should see version details.

---

## 📂 2. Project Setup

To create a new animation project, create a folder inside the `projects/` directory.

### Folder Structure
```
/projects/my-new-animation/
  ├── script.txt      <-- Your text script (one scene per line)
  └── config.yaml     <-- Project settings (quality, resolution, voice)
```

### Config Example (`config.yaml`)
```yaml
project_name: "my-animation"
quality: "high"         # low, medium, or high
resolution: "1080p"      # 720p or 1080p
voice: "female"         # male or female
```

---

## 🖥️ 3. Running via UI (Recommended)

The easiest way to run the studio is through the simple web interface.

1. **Launch the UI**:
   ```bash
   streamlit run ui.py
   ```
2. **Select Project**: Use the dropdown to choose your project folder.
3. **Adjust Settings**: Change quality, resolution, or voice on the fly.
4. **Preview Mode**: Toggle this to process only the first 2 scenes (great for testing!).
5. **Run**: Click **🚀 Run Production**. You can watch the progress logs in real-time.
6. **Download**: Once finished, download buttons for the **Final Video** and **Project Bundle** will appear.

---

## ⌨️ 4. Running via CLI (Alternative)

For power users, you can run the engine directly from the terminal.

- **Full Run**:
  ```bash
  python3 src/engine.py run projects/my-project/config.yaml
  ```
- **Preview Run**:
  ```bash
  python3 src/engine.py preview projects/my-project/config.yaml
  ```

---

## 📦 5. Outputs Explained

- **`final_video.mp4`**: Your finished, stitched animation with audio.
- **`project_bundle.tar.gz`**: A compressed package containing everything (master video, individual scene clips, and logs).
- **`/output` Folder**: Located inside your project folder, contains all raw scene-wise assets.

---

## ❓ 6. Basic Troubleshooting

- **FFmpeg not detected**: Ensure FFmpeg is installed and added to your system's Environment Variables (Path).
- **Missing dependencies**: Re-run `pip install -r requirements.txt`.
- **UI not loading**: Check if another process is using the Streamlit port (default is 8501) or check for Python errors in the terminal.
- **Scene generation fails**: Ensure your `script.txt` isn't empty and your project folder structure is correct.
