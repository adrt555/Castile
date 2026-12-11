const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const listPath = 'E:\\Download\\(LIST) - ROCA USA 2026 PRICE BOOK IV-JAN - 2.xlsx';
const costPath = 'E:\\Download\\(COST) - ROCA USA 2026 PRICE BOOK I-JAN.xlsx';

console.log('Loading List Price Book:', listPath);
const listWb = XLSX.readFile(listPath);

console.log('Loading Cost Price Book:', costPath);
const costWb = XLSX.readFile(costPath);

function parseWorkbook(wb, isList = true) {
    const map = new Map();
    ['2026 PRICING', '2026 SPECIAL ORDER PRICING'].forEach(sheetName => {
        const isSpecialOrder = sheetName.includes('SPECIAL ORDER');
        const ws = wb.Sheets[sheetName];
        if (!ws) return;
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
        let currentCollection = '';
        let currentSize = '';
        let currentPrice = 0;
        let currentSqftPerBox = 0;
        let currentBoxesPerPallet = 0;

        const offset = isSpecialOrder ? -1 : 0;
        const skuCol = 2 + offset;
        const sizeCol = 3 + offset;
        const descCol = 4 + offset;
        const uomCol = 5 + offset;
        const priceCol = 6 + offset;
        const pcCol = 7 + offset;
        const sfCol = 8 + offset;
        const lbsCol = 9 + offset;
        const bxsCol = 10 + offset;

        for (let r = 0; r < data.length; r++) {
            const row = data[r];
            if (!row || row.length === 0) continue;

            const firstFew = row.slice(0, 5).map(x => String(x || '').trim()).join(' ');
            if (firstFew.includes(' - ') && !firstFew.toUpperCase().includes('SKU') && !firstFew.toUpperCase().includes('CARTON') && !firstFew.toUpperCase().includes('SPECIAL ORDER')) {
                currentCollection = firstFew.split(' - ')[0].replace(/\s+/g, ' ').trim();
                currentSize = '';
                currentPrice = 0;
                currentSqftPerBox = 0;
                currentBoxesPerPallet = 0;
                continue;
            }

            const rawSku = String(row[skuCol] || '').trim();
            if (!rawSku || rawSku.toUpperCase() === 'SKU' || rawSku.includes('thickness') || rawSku.length < 5) continue;
            const cleanSku = rawSku.replace(/\*/g, '').trim();
            if (cleanSku.toLowerCase().includes('change of') || cleanSku.toLowerCase().includes('discontinued') || cleanSku.toLowerCase().includes('stock please')) continue;

            const rowSize = String(row[sizeCol] || '').trim();
            if (rowSize && rowSize.toUpperCase() !== 'SIZE') currentSize = rowSize;

            const desc = String(row[descCol] || '').trim();

            const rawPrice = row[priceCol];
            if (typeof rawPrice === 'number' && rawPrice > 0) currentPrice = rawPrice;
            else if (typeof rawPrice === 'string' && parseFloat(rawPrice.replace(/[$,]/g, '')) > 0) currentPrice = parseFloat(rawPrice.replace(/[$,]/g, ''));

            const rawSf = row[sfCol];
            if (typeof rawSf === 'number' && rawSf > 0) currentSqftPerBox = rawSf;
            else if (typeof rawSf === 'string' && parseFloat(rawSf.replace(/,/g, '')) > 0) currentSqftPerBox = parseFloat(rawSf.replace(/,/g, ''));

            const rawBxs = row[bxsCol];
            if (typeof rawBxs === 'number' && rawBxs > 0) currentBoxesPerPallet = rawBxs;
            else if (typeof rawBxs === 'string' && parseInt(rawBxs.replace(/,/g, ''), 10) > 0) currentBoxesPerPallet = parseInt(rawBxs.replace(/,/g, ''), 10);

            if (cleanSku && currentPrice > 0) {
                map.set(cleanSku.toUpperCase(), {
                    sku: cleanSku,
                    name: desc || (currentCollection + ' ' + currentSize),
                    collection: currentCollection,
                    size: currentSize,
                    price: currentPrice,
                    sqftPerBox: currentSqftPerBox,
                    boxesPerPallet: currentBoxesPerPallet
                });
            }
        }
    });
    return map;
}

const listDataMap = parseWorkbook(listWb, true);
const costDataMap = parseWorkbook(costWb, false);

console.log(`Parsed ${listDataMap.size} SKUs from LIST book.`);
console.log(`Parsed ${costDataMap.size} SKUs from COST book.`);

// 1. UPDATE src/app/data/extracted_products.json
const extractedJsonPath = path.join(__dirname, '..', 'src', 'app', 'data', 'extracted_products.json');
const extractedProducts = JSON.parse(fs.readFileSync(extractedJsonPath, 'utf8'));

let updatedCount = 0;
extractedProducts.forEach(item => {
    const listInfo = listDataMap.get(item.sku.toUpperCase());
    if (listInfo && listInfo.price > 0) {
        item.pricePerSqft = listInfo.price;
        if (listInfo.sqftPerBox > 0) item.sqftPerBox = listInfo.sqftPerBox;
        updatedCount++;
    }
});

fs.writeFileSync(extractedJsonPath, JSON.stringify(extractedProducts, null, 2), 'utf8');
console.log(`Updated ${updatedCount} items in extracted_products.json with LIST prices.`);

// 2. UPDATE src/lib/crmProducts.ts
const crmProductsPath = path.join(__dirname, '..', 'src', 'lib', 'crmProducts.ts');
const oldCrmContent = fs.readFileSync(crmProductsPath, 'utf8');

// Preserve Dune products from the existing crmProducts file
const duneRegex = /\{id:"dune_[^}]+\}/g;
const duneMatches = oldCrmContent.match(duneRegex) || [];
console.log(`Preserved ${duneMatches.length} Dune luxury accent items in CRM.`);

// Build new Roca CRM items with both COST and LIST prices
const rocaCrmItems = [];
extractedProducts.forEach(prod => {
    const listInfo = listDataMap.get(prod.sku.toUpperCase());
    const costInfo = costDataMap.get(prod.sku.toUpperCase());

    const listPrice = listInfo ? listInfo.price : (prod.pricePerSqft || 5.0);
    const costPrice = costInfo ? costInfo.price : parseFloat((listPrice * 0.58).toFixed(2));
    const sqftBox = prod.sqftPerBox || 15.0;
    const bxsPallet = (listInfo && listInfo.boxesPerPallet) || 48;

    rocaCrmItems.push({
        id: prod.id,
        sku: prod.sku,
        name: prod.name,
        collection: prod.collection,
        size: prod.size,
        costPricePerSqft: costPrice,
        sellingPricePerSqft: listPrice,
        sqftPerBox: sqftBox,
        boxesPerPallet: bxsPallet,
        category: prod.category || "Porcelain & Ceramic",
        image: prod.image || "https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1-400x400.jpeg.webp"
    });
});

let crmFileContent = `// AUTO-GENERATED from ROCA USA 2026 LIST & COST Price Books
// sellingPricePerSqft = Official Customer LIST Price (from (LIST) - ROCA USA 2026 PRICE BOOK IV-JAN - 2.xlsx)
// costPricePerSqft = Dealer COST Price (from (COST) - ROCA USA 2026 PRICE BOOK I-JAN.xlsx)
// Updated: ${new Date().toISOString()}

export interface CRMProductSKU {
    id: string;
    sku: string;
    name: string;
    collection: string;
    size: string;
    costPricePerSqft: number;   // Dealer cost from ROCA price book
    sellingPricePerSqft: number; // Official Customer LIST price
    sqftPerBox: number;
    boxesPerPallet: number;      // BXS column from price book
    category: string;
    image: string;
    description?: string;
}

export function calcBoxQuantity(requestedSqft: number, sqftPerBox: number): {
    boxes: number; actualSqft: number;
} {
    if (!sqftPerBox || sqftPerBox <= 0) return { boxes: 0, actualSqft: requestedSqft };
    const boxes = Math.ceil(requestedSqft / sqftPerBox);
    return { boxes, actualSqft: parseFloat((boxes * sqftPerBox).toFixed(4)) };
}

export const crmProducts: CRMProductSKU[] = [
`;

rocaCrmItems.forEach(item => {
    crmFileContent += `    { id:${JSON.stringify(item.id)}, sku:${JSON.stringify(item.sku)}, name:${JSON.stringify(item.name)}, collection:${JSON.stringify(item.collection)}, size:${JSON.stringify(item.size)}, costPricePerSqft:${item.costPricePerSqft}, sellingPricePerSqft:${item.sellingPricePerSqft}, sqftPerBox:${item.sqftPerBox}, boxesPerPallet:${item.boxesPerPallet}, category:${JSON.stringify(item.category)}, image:${JSON.stringify(item.image)} },\n`;
});

// Append preserved Dune items
duneMatches.forEach(duneItemStr => {
    crmFileContent += `    ${duneItemStr},\n`;
});

crmFileContent += `];\n`;

fs.writeFileSync(crmProductsPath, crmFileContent, 'utf8');
console.log(`Generated crmProducts.ts with ${rocaCrmItems.length} Roca items and ${duneMatches.length} Dune items.`);
console.log('Price update completed successfully.');
