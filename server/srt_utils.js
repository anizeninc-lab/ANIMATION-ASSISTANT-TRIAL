const fs = require('fs');

function formatSrtTime(seconds) {
    const date = new Date(0);
    date.setSeconds(seconds);
    const ms = Math.floor((seconds % 1) * 1000);
    return date.toISOString().substr(11, 8) + ',' + ms.toString().padStart(3, '0');
}

function generateSrt(scenes, outputPath) {
    let srtContent = '';
    let currentTime = 0;

    scenes.forEach((scene, index) => {
        const startTime = formatSrtTime(currentTime);
        currentTime += scene.duration;
        const endTime = formatSrtTime(currentTime);

        srtContent += `${index + 1}\n`;
        srtContent += `${startTime} --> ${endTime}\n`;
        srtContent += `${scene.audio_text}\n\n`;
    });

    fs.writeFileSync(outputPath, srtContent);
    console.log(`[SRT] Generated subtitles at ${outputPath}`);
}

module.exports = { generateSrt };
