import streamlit as st
import os
import yaml
import subprocess
from src.engine import FreeTierAnimationEngine

st.set_page_config(page_title="AI Animation Studio", layout="wide")

st.title("🎬 AI Animation Studio (Local)")

# Project Selection
projects_dir = "./projects"
project_list = [d for d in os.listdir(projects_dir) if os.path.isdir(os.path.join(projects_dir, d))]
selected_project = st.selectbox("Select Project", project_list)

if selected_project:
    project_path = os.path.join(projects_dir, selected_project)
    config_path = os.path.join(project_path, "config.yaml")

    with open(config_path, 'r') as f:
        config = yaml.safe_load(f)

    st.subheader(f"Config: {selected_project}")
    col1, col2, col3 = st.columns(3)
    with col1:
        quality = st.selectbox("Quality", ["low", "medium", "high"], index=["low", "medium", "high"].index(config.get("quality", "medium")))
    with col2:
        resolution = st.selectbox("Resolution", ["720p", "1080p"], index=["720p", "1080p"].index(config.get("resolution", "1080p")))
    with col3:
        voice = st.selectbox("Voice", ["male", "female"], index=["male", "female"].index(config.get("voice", "female")))

    preview_mode = st.toggle("Preview Mode (First 2 scenes only)")

    if st.button("🚀 Run Production"):
        # Update config before running
        config["quality"] = quality
        config["resolution"] = resolution
        config["voice"] = voice
        with open(config_path, 'w') as f:
            yaml.dump(config, f)

        engine = FreeTierAnimationEngine(config_path)
        with st.status("Processing Pipeline...", expanded=True) as status:
            st.write("Initializing Engine...")
            engine.run(config_path, preview=preview_mode)
            st.write("Done!")
            status.update(label="Production Complete!", state="complete")

        # Download Buttons
        final_video = os.path.join(project_path, "final_video.mp4")
        bundle_path = f"{config['project_name']}_bundle.tar.gz"

        if os.path.exists(final_video):
            with open(final_video, "rb") as f:
                st.download_button("📥 Download Final Video", f, file_name="final_video.mp4")

        if os.path.exists(bundle_path):
            with open(bundle_path, "rb") as f:
                st.download_button("📦 Download Project Bundle (.tar.gz)", f, file_name=bundle_path)
