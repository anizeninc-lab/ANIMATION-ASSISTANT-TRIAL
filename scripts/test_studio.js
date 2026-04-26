const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const TEST_PROJECT_NAME = "automated-test-project";
const PROJECTS_DIR = path.join(__dirname, "../projects");
const TEST_PROJECT_DIR = path.join(PROJECTS_DIR, TEST_PROJECT_NAME);
const ENGINE_PATH = path.join(__dirname, "../src/engine.py");

const results = [];

function log(step, status, message = "") {
    const icon = status === "PASS" ? "✅" : "❌";
    console.log(`${icon} [${step}] ${status} ${message}`);
    results.push({ step, status, message });
}

async function runTest() {
    console.log("🚀 Starting Automated Studio Validation...\n");

    // 1. Setup Project
    try {
        if (fs.existsSync(TEST_PROJECT_DIR)) {
            fs.rmSync(TEST_PROJECT_DIR, { recursive: true, force: true });
        }
        fs.mkdirSync(TEST_PROJECT_DIR, { recursive: true });

        const projectJson = {
            project: TEST_PROJECT_NAME,
            settings: {
                resolution: "1280x720",
                max_scenes: 3,
                max_duration_per_scene: 5,
                base_style: "Test"
            },
            scenes: [
                { id: 1, prompt: "Test Scene 1", duration: 2, audio_text: "Hello world" }
            ]
        };
        fs.writeFileSync(path.join(TEST_PROJECT_DIR, "project.json"), JSON.stringify(projectJson, null, 2));
        log("Setup", "PASS", "Created test project structure.");
    } catch (e) {
        log("Setup", "FAIL", e.message);
        process.exit(1);
    }

    // 2. Run Engine
    console.log("⚙️ Running Engine...");
    const pythonCmd = process.env.PYTHON_PATH || 'python3';
    const engineRun = spawnSync(pythonCmd, [ENGINE_PATH, path.join(TEST_PROJECT_DIR, "project.json")]);

    if (engineRun.status === 0) {
        log("Engine Execution", "PASS");
    } else {
        log("Engine Execution", "FAIL", engineRun.stderr.toString());
    }

    // 3. Validate Artifacts
    const artifacts = [
        { name: "Scene Video", path: "output/scene_1.mp4" },
        { name: "Final Video", path: "final_video.mp4" },
        { name: "Thumbnail", path: "thumbnail.png" }
    ];

    artifacts.forEach(art => {
        const fullPath = path.join(TEST_PROJECT_DIR, art.path);
        if (fs.existsSync(fullPath)) {
            log(`Artifact: ${art.name}`, "PASS", `Found at ${art.path}`);
        } else {
            log(`Artifact: ${art.name}`, "FAIL", `Missing at ${art.path}`);
        }
    });

    // 4. Validate Export Pack
    const dateStr = new Date().toISOString().split('T')[0];
    const exportDir = path.join(__dirname, "../projects/exports", dateStr);
    const expectedExport = path.join(exportDir, `generic_automated-test-project_v1.mp4`);

    if (fs.existsSync(expectedExport)) {
        log("Export Pack", "PASS", "Asset found in dated export folder.");
    } else {
        log("Export Pack", "FAIL", "Export file missing.");
    }

    // 5. Final Report
    console.log("\n--- 📊 QA REPORT ---");
    const passed = results.filter(r => r.status === "PASS").length;
    const total = results.length;
    console.log(`Summary: ${passed}/${total} checks passed.`);

    const reportPath = path.join(__dirname, "../qa_report.json");
    fs.writeFileSync(reportPath, JSON.stringify({
        timestamp: new Date().toISOString(),
        summary: { total, passed, failed: total - passed },
        details: results
    }, null, 2));
    console.log(`Report saved to ${reportPath}\n`);

    if (passed < total) process.exit(1);
}

runTest();
