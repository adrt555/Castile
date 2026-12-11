const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const excelPath = 'E:\\Download\\(LIST) - ROCA USA 2026 PRICE BOOK IV-JAN - 2.xlsx';
if (!fs.existsSync(excelPath)) {
    console.error('Excel price book not found at:', excelPath);
    process.exit(1);
}

const wb = XLSX.readFile(excelPath);
const allExtracted = [];

// Helper to clean collection name
function cleanCollectionName(raw) {
    if (!raw) return '';
    let name = raw.toString().trim();
    // remove trailing tags
    name = name.replace(/\s*-\s*.*$/, '');
    name = name.replace(/\s+/g, ' ').trim();
    return name.toUpperCase();
}

function parsePricingSheet(sheetName) {
    const ws = wb.Sheets[sheetName];
    if (!ws) return;
    const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

    let currentCollection = '';
    let currentCategory = 'Porcelain & Ceramic';

    for (let r = 0; r < data.length; r++) {
        const row = data[r];
        if (!row || row.length === 0) continue;

        const col0 = (row[0] || '').toString().trim();
        const col1 = (row[1] || '').toString().trim();
        const col2 = (row[2] || '').toString().trim();
        const col3 = (row[3] || '').toString().trim();
        const col4 = (row[4] || '').toString().trim();

        // 1. Detect Collection Header
        // In Roca sheets, header rows have 'CARTON' / 'PALLET' or 'PRICE PER BOX' or are bold uppercase title
        const isHeaderRow = row.some(cell => typeof cell === 'string' && (cell.includes('CARTON') || cell.includes('PALLET') || cell.includes('PRICE PER BOX')));
        
        if (isHeaderRow) {
            const rawTitle = col2 || col1 || col0;
            if (rawTitle && !rawTitle.includes('SKU') && !rawTitle.includes('CARTON')) {
                currentCollection = cleanCollectionName(rawTitle);
            }
            continue;
        }

        // Check if row has an explicit standalone Collection Title like "ALBA", "AMBER", "CONTOUR", "DOLCE + VITA", "PANAMA", "RIVIERE", "TAJ MAHAL"
        if (col2 && col2 === col2.toUpperCase() && col2.length >= 3 && !row[6] && !row[7] && !row[8] && !col2.includes('SKU') && !col2.startsWith('F') && !col2.startsWith('U') && !col2.startsWith('G') && !col2.startsWith('E')) {
            currentCollection = cleanCollectionName(col2);
            continue;
        }

        // 2. Detect SKU row
        // SKU is in Col 2 (or Col 1)
        let sku = col2;
        let size = col3;
        let desc = col4;
        let uom = (row[5] || 'SF').toString().trim().toUpperCase();
        let listPrice = parseFloat(row[6]) || 0;
        let pcsPerBox = parseInt(row[7]) || 1;
        let sqftPerBox = parseFloat(row[8]) || 0;
        let lbsPerBox = parseFloat(row[9]) || 0;
        let boxesPerPallet = parseInt(row[10]) || 0;

        // If col 2 looks like a SKU (5+ chars, letters and digits)
        if (sku && sku.length >= 4 && !sku.includes('SKU') && !sku.includes('NOTE') && !sku.includes('CARTON')) {
            // If size is empty, check if it was previously set or can be extracted from description
            if (!desc && size && size.length > 8) {
                desc = size;
                size = '';
            }

            // Fill missing price or sqftPerBox from previous if row is a secondary variation
            if (!listPrice && r > 0) {
                for (let prev = r - 1; prev >= Math.max(0, r - 10); prev--) {
                    if (data[prev] && data[prev][6]) {
                        listPrice = parseFloat(data[prev][6]) || 0;
                        if (!sqftPerBox) sqftPerBox = parseFloat(data[prev][8]) || 0;
                        if (!pcsPerBox || pcsPerBox === 1) pcsPerBox = parseInt(data[prev][7]) || 1;
                        if (!size) size = (data[prev][3] || '').toString().trim();
                        break;
                    }
                }
            }

            // If size is still empty, extract from description (e.g. 24"x48", 12"x24", 8x8, 3x12)
            if (!size && desc) {
                const match = desc.match(/(\d+[\.\d]*\s*["xX×]\s*\d+[\.\d]*)/);
                if (match) size = match[1].replace(/["\s]/g, '').toUpperCase();
            }

            // If sqftPerBox is 0, estimate from size and pcs
            if (!sqftPerBox && size) {
                const parts = size.match(/(\d+)X(\d+)/i);
                if (parts) {
                    const w = parseFloat(parts[1]);
                    const h = parseFloat(parts[2]);
                    const sqftPerPc = (w * h) / 144;
                    sqftPerBox = parseFloat((sqftPerPc * pcsPerBox).toFixed(3));
                }
            }

            if (!sqftPerBox) sqftPerBox = 15.0; // standard box fallback

            const pricePerBox = parseFloat((listPrice * sqftPerBox).toFixed(2));

            // Clean SKU name
            sku = sku.replace(/\*/g, '').trim();

            const item = {
                id: `roca_${sku.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
                sku: sku,
                name: desc || `${currentCollection} ${size || ''}`,
                collection: currentCollection || 'ROCA SURFACES',
                size: size || 'Standard',
                uom: uom || 'SF',
                pricePerSqft: listPrice || 4.50,
                pricePerBox: pricePerBox,
                piecesPerBox: pcsPerBox || 1,
                sqftPerBox: sqftPerBox,
                lbsPerBox: lbsPerBox || 50,
                boxesPerPallet: boxesPerPallet || 36,
                category: currentCategory,
                image: '/products/placeholder.jpg'
            };

            allExtracted.push(item);
        }
    }
}

parsePricingSheet('2026 PRICING');
parsePricingSheet('2026 SPECIAL ORDER PRICING');

console.log('Total extracted SKUs:', allExtracted.length);

// Count per collection
const colCount = {};
allExtracted.forEach(item => {
    colCount[item.collection] = (colCount[item.collection] || 0) + 1;
});
console.log('Unique Collections:', Object.keys(colCount).length);
console.log('Collection counts:', colCount);

// Verify ALASKA and ALBA
const alaskaItems = allExtracted.filter(x => x.collection === 'ALASKA');
console.log('\n=== ALASKA SKUS ===');
console.log(alaskaItems);

const albaItems = allExtracted.filter(x => x.collection === 'ALBA');
console.log('\n=== ALBA SKUS ===');
console.log(albaItems);

// Write to extracted_products.json
fs.writeFileSync(
    path.join(__dirname, '../src/app/data/extracted_products.json'),
    JSON.stringify(allExtracted, null, 2),
    'utf8'
);
console.log('Successfully updated src/app/data/extracted_products.json!');
