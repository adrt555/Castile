const sharp = require('sharp');
const path = require('path');

const input = path.join(__dirname, '../public/castile_logo_new.png');
const output = path.join(__dirname, '../public/castile_logo_new_transparent.png');

console.log('Reading:', input);

sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
    .then(({ data, info }) => {
        const { width, height } = info;
        console.log(`Image: ${width}x${height}, channels: ${info.channels}`);

        for (let i = 0; i < width * height; i++) {
            const r = data[i * 4];
            const g = data[i * 4 + 1];
            const b = data[i * 4 + 2];
            
            // If the pixel is close to white (all channels high), make it transparent
            if (r > 240 && g > 240 && b > 240) {
                data[i * 4 + 3] = 0; // Alpha channel to 0 (transparent)
            }
        }

        return sharp(data, { raw: { width, height, channels: 4 } })
            .png()
            .toFile(output);
    })
    .then(() => {
        console.log('Saved transparent version to:', output);
    })
    .catch(err => {
        console.error('Error:', err.message);
    });
