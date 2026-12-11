const fs = require('fs');
const { PDFParse } = require('pdf-parse');

async function inspect() {
    try {
        const fileBuffer = fs.readFileSync('public/Laufen PriceList 2025-26.pdf');
        const uint8 = new Uint8Array(fileBuffer);
        const parser = new PDFParse({ data: uint8 });
        const textData = await parser.getText();
        const lines = textData.text.split('\n');
        
        const skusToFind = ['H221342', 'H820978', 'H243952', 'H292340', 'H824971'];
        for (const sku of skusToFind) {
            console.log(`\n\n==================== SEARCHING FOR ${sku} ====================`);
            for (let i = 0; i < lines.length; i++) {
                const line = lines[i].trim();
                if (line.includes(sku)) {
                    console.log(`Found "${sku}" at line ${i}: "${line}"`);
                    for (let j = 1; j <= 12; j++) {
                        if (i + j < lines.length) {
                            console.log(`  [+${j}]: "${lines[i+j].trim()}"`);
                        }
                    }
                }
            }
        }
    } catch (e) {
        console.error(e);
    }
}

inspect();
