import os
import json
import logging
import argparse
import subprocess
import time
from datetime import datetime

# Tagged logging
logging.basicConfig(level=logging.INFO, format='%(message)s')

class FreeTierAnimationEngine:
    def __init__(self, project_json_path):
        self.project_path = project_json_path
        self.project_dir = os.path.abspath(os.path.dirname(project_json_path))
        self.output_dir = os.path.join(self.project_dir, "output")

        with open(project_json_path, 'r') as f:
            self.data = json.load(f)

        self.settings = self.data.get("settings", {})
        self.max_scenes = self.settings.get("max_scenes", 5)
        self.max_duration = self.settings.get("max_duration_per_scene", 10)

    def log(self, tag, message):
        timestamp = datetime.now().strftime("%H:%M:%S")
        print(f"[{timestamp}] [{tag}] {message}", flush=True)

    def generate_scene(self, scene, quick_fix=False):
        sid = scene['id']
        path = os.path.join(self.output_dir, f"scene_{sid}.mp4")

        if quick_fix and os.path.exists(path):
            self.log(f"Scene {sid}", "Quick Fix: Using cached asset.")
            return path

        # Style Prefix and Prompt Pack logic
        base_style = self.settings.get("base_style", "Cartoon")
        prompt_pack = self.settings.get("prompt_pack", "")
        full_prompt = f"{base_style} style, {scene['prompt']}, {prompt_pack}"

        self.log(f"Scene {sid}", f"Generating animation... [Prompt: {full_prompt[:50]}...]")

        # Free Tier Safeguard
        if sid > self.max_scenes:
            self.log(f"Scene {sid}", "Limit Reached: Using free-tier fallback placeholder.")
            return self.create_placeholder(sid, "gray")

        # Platform-based Resolution logic
        res = self.settings.get("resolution", "1280x720")

        # Simulate Generation (using ffmpeg to create actual playable video)
        try:
            # Simulate latency
            time.sleep(0.5)
            subprocess.run([
                "ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c=black:s={res}:d={scene.get('duration', 2)}",
                "-vf", f"drawtext=text='Scene {sid} ({res})':fontcolor=white:fontsize=50:x=(w-text_w)/2:y=(h-text_h)/2",
                "-pix_fmt", "yuv420p", path
            ], check=True, capture_output=True)
            return path
        except Exception as e:
            self.log(f"Scene {sid}", f"Generation failed: {e}. Falling back.")
            return self.create_placeholder(sid, "red")

    def create_placeholder(self, sid, color):
        path = os.path.join(self.output_dir, f"scene_{sid}_fallback.mp4")
        subprocess.run([
            "ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c={color}:s=1280x720:d=1",
            "-pix_fmt", "yuv420p", path
        ], check=True, capture_output=True)
        return path

    def generate_audio(self):
        self.log("Audio", "Generating Hinglish voiceover...")
        path = os.path.join(self.output_dir, "audio.mp3")
        subprocess.run([
            "ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "5", path
        ], check=True, capture_output=True)
        return path

    def stitch(self, scenes, audio):
        self.log("FFmpeg", f"Merging {len(scenes)} scenes with master audio...")
        output = os.path.join(self.project_dir, "final_video.mp4")

        list_path = os.path.join(self.output_dir, "list.txt")
        with open(list_path, "w") as f:
            for s in scenes:
                f.write(f"file '{os.path.abspath(s)}'\n")

        subprocess.run([
            "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", list_path,
            "-i", audio, "-c:v", "libx264", "-c:a", "aac", "-shortest", output
        ], check=True, capture_output=True)

        return output

    def run(self, target_scene=None, quick_fix=False):
        self.log("Engine", f"Production Start: {self.data['project']}")
        os.makedirs(self.output_dir, exist_ok=True)

        scenes = self.data['scenes']
        if target_scene:
            scenes = [s for s in scenes if str(s['id']) == str(target_scene)]

        processed = []
        for s in scenes:
            processed.append(self.generate_scene(s, quick_fix))

        audio = self.generate_audio()

        # If we only generated one scene, we might want to just re-stitch everything
        if target_scene:
            self.log("Engine", "Single scene regenerated. Re-stitching full timeline...")
            all_scenes = [os.path.join(self.output_dir, f"scene_{s['id']}.mp4") for s in self.data['scenes']]
            final = self.stitch(all_scenes, audio)
        else:
            final = self.stitch(processed, audio)

        self.log("Engine", f"SUCCESS: Final video at {final}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("project_json")
    parser.add_argument("--scene", help="Regenerate specific scene")
    parser.add_argument("--quick-fix", action="store_true", help="Skip existing")
    args = parser.parse_args()

    engine = FreeTierAnimationEngine(args.project_json)
    engine.run(target_scene=args.scene, quick_fix=args.quick_fix)
