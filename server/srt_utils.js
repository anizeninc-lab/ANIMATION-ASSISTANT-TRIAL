const fs = require('fs');

function formatSrtTime(seconds) {
    const date = new Date(0);
    date.setSeconds(seconds);
    const ms = Math.floor((seconds % 1) * 1000);
    return date.toISOString().substr(11, 8) + ',' + ms.toString().padStart(3, '0');
}

function wrapText(text, maxChars = 40) {
    const words = text.split(' ');
    let lines = [];
    let currentLine = '';

    words.forEach(word => {
        if ((currentLine + word).length > maxChars) {
            lines.push(currentLine.trim());
            currentLine = word + ' ';
        } else {
            currentLine += word + ' ';
        }
    });
    lines.push(currentLine.trim());
    return lines.join('\n');
}

function generateSrt(scenes, outputPath) {
    let srtContent = '';
    let currentTime = 0;

    scenes.forEach((scene, index) => {
        const startTime = formatSrtTime(currentTime);
        currentTime += scene.duration;
        const endTime = formatSrtTime(currentTime);

        const polishedText = wrapText(scene.audio_text);

        srtContent += `${index + 1}\n`;
        srtContent += `${startTime} --> ${endTime}\n`;
        srtContent += `${polishedText}\n\n`;
    });

    fs.writeFileSync(outputPath, srtContent);
    console.log(`[SRT] Generated subtitles at ${outputPath}`);
}

module.exports = { generateSrt };
