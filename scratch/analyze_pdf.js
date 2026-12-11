const fs = require('fs');
const { PDFParse } = require('pdf-parse');

async function analyze() {
    try {
        const fileBuffer = fs.readFileSync('public/Laufen PriceList 2025-26.pdf');
        const uint8 = new Uint8Array(fileBuffer);
        const parser = new PDFParse({ data: uint8 });
        const textData = await parser.getText();
        const lines = textData.text.split('\n');
        
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].includes('H221342')) {
                console.log(`\nFound H221342 at line ${i}: "${lines[i]}"`);
                for (let j = 1; j <= 12; j++) {
                    console.log(`  [+${j}]: "${lines[i+j]}"`);
                }
            }
        }
    } catch (e) {
        console.error(e);
    }
}

analyze();
