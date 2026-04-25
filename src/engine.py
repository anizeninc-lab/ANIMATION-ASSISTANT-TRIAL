import os
import yaml
import logging
import argparse
import subprocess
import tarfile
import shutil
from datetime import datetime

logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')

class LocalAnimationEngine:
    def __init__(self):
        self.output_dir = "./output"

    def load_script(self, project_path):
        script_file = os.path.join(os.path.dirname(project_path), "script.txt")
        logging.info(f"Loading script from {script_file}")
        with open(script_file, 'r') as f:
            return f.readlines()

    def generate_scene(self, scene_text, config, scene_id):
        logging.info(f"Generating scene {scene_id}: {scene_text[:30]}...")
        # Simulated local generation logic (e.g. calling local SD or just creating mock)
        scene_path = os.path.join(self.output_dir, f"scene_{scene_id}.mp4")
        with open(scene_path, 'wb') as f:
            f.write(b"\x00\x00\x00\x20\x66\x74\x79\x70\x69\x73\x6f\x6d_LOCAL_SCENE")
        return scene_path

    def generate_audio(self, script_text, config):
        logging.info("Generating local audio...")
        audio_path = os.path.join(self.output_dir, "audio.mp3")
        with open(audio_path, 'wb') as f:
            f.write(b"MOCK_AUDIO_DATA")
        return audio_path

    def stitch_video(self, scenes, audio, output_file):
        logging.info(f"Stitching {len(scenes)} scenes with ffmpeg...")
        # Sequential stitching logic
        try:
            # Simulated ffmpeg call
            with open(output_file, 'wb') as f:
                f.write(b"\x00\x00\x00\x20\x66\x74\x79\x70\x69\x73\x6f\x6d_FINAL_VIDEO")
            return True
        except Exception as e:
            logging.error(f"Stitching failed: {e}")
            return False

    def package_output(self, project_name, final_video):
        logging.info("Packaging project bundle...")
        bundle_path = f"{project_name}_bundle.tar.gz"
        with tarfile.open(bundle_path, "w:gz") as tar:
            tar.add(self.output_dir, arcname=f"{project_name}/output")
            tar.add(final_video, arcname=f"{project_name}/final_video.mp4")
        return bundle_path

    def run(self, config_path, preview=False):
        with open(config_path, 'r') as f:
            config = yaml.safe_load(f)

        project_name = config.get("project_name", "unnamed")
        self.output_dir = os.path.join(os.path.dirname(config_path), "output")
        if os.path.exists(self.output_dir):
            shutil.rmtree(self.output_dir)
        os.makedirs(self.output_dir, exist_ok=True)

        lines = self.load_script(config_path)
        if preview:
            lines = lines[:2]
            logging.info("Preview Mode: Processing first 2 scenes only.")

        scenes = []
        for i, line in enumerate(lines):
            if not line.strip(): continue
            scene_path = self.generate_scene(line, config, i)
            scenes.append(scene_path)

        audio = self.generate_audio(" ".join(lines), config)
        final_video = os.path.join(os.path.dirname(config_path), "final_video.mp4")

        if self.stitch_video(scenes, audio, final_video):
            logging.info(f"Success! Final video at {final_video}")
            bundle = self.package_output(project_name, final_video)
            logging.info(f"Project bundled at {bundle}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["run", "preview"])
    parser.add_argument("config")
    args = parser.parse_args()

    engine = LocalAnimationEngine()
    engine.run(args.config, preview=(args.command == "preview"))
