const fs = require('fs');
const path = require('path');

// 1. Read CSV
const rawCsv = fs.readFileSync('src/app/data/roca_2026_price_book.csv', 'utf8');
const lines = rawCsv.split(/\r?\n/);

function parseCsvLine(line) {
  const cols = [];
  let inQuotes = false;
  let cur = '';
  for (let c = 0; c < line.length; c++) {
    const ch = line[c];
    if (ch === '"') {
      if (inQuotes && line[c+1] === '"') {
        cur += '"';
        c++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cols.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cols.push(cur.trim());
  return cols;
}

let inDataSection = false;
let isSpecialOrder = false;
let currentCollection = '';
let currentSize = '';
let currentPrice = 0;
let currentUom = 'SF';
let currentPcs = 1;
let currentSf = 0;
let currentLbs = 0;
let currentBxs = 0;

const parsedCsvProducts = new Map();

for (let r = 0; r < lines.length; r++) {
  const line = lines[r];
  if (!line || !line.trim()) continue;

  if (line.includes('ABACO    - GLAZED PORCELAIN')) inDataSection = true;
  if (!inDataSection) continue;

  if (line.includes('SPECIAL ORDER')) {
    isSpecialOrder = true;
    currentCollection = '';
    currentSize = '';
    currentPrice = 0;
    currentSf = 0;
    currentBxs = 0;
    currentPcs = 1;
    continue;
  }

  if (line.includes('2026 WARRANTY') || line.includes('CUSTOMER SERVICE HOURS')) break;

  const cols = parseCsvLine(line);
  const fullText = cols.join(' ');
  const headerMatch = fullText.match(/^\s*([A-Z0-9\s\+\.\&]+?)\s*-\s*(GLAZED|CERAMIC|COLOR BODY|GRES|UNGLAZED|PORCELAIN|QUARRY|RECYCLED|BRUSHED|NATURAL|FULL BODY|WHITE BODY|SLABS)/i);
  
  if (headerMatch && (fullText.includes('CARTON') || fullText.includes('PALLET') || cols.length <= 6)) {
    currentCollection = headerMatch[1].trim().toUpperCase().replace(/\s+/g, ' ');
    currentSize = '';
    currentPrice = 0;
    currentSf = 0;
    currentBxs = 0;
    currentPcs = 1;
    continue;
  }

  if (!headerMatch && (cols[2] || cols[1])) {
    const candidate = (cols[2] || cols[1]).trim().toUpperCase();
    if (cols.some(c => c.includes('CARTON') || c.includes('PALLET')) && !cols.some(c => c.includes('SKU'))) {
      const cleanCandidate = candidate.replace(/\s*-\s*.*$/, '').replace(/[^A-Z0-9\s\+\.\&]/g, '').trim();
      if (cleanCandidate && cleanCandidate.length > 2) {
        currentCollection = cleanCandidate;
        currentSize = '';
        currentPrice = 0;
        currentSf = 0;
        currentBxs = 0;
        currentPcs = 1;
        continue;
      }
    }
  }

  if (cols.some(c => c === 'SKU' || c === 'SKU DESCRIPTION')) continue;
  if (fullText.includes('change of thickness') || fullText.includes('broken pallet fee') || fullText.includes('Once the inventory is depleted') || fullText.includes('Additional formats')) {
    continue;
  }

  let sku = '';
  let size = '';
  let desc = '';
  let uom = '';
  let rawPrice = '';
  let rawPcs = '';
  let rawSf = '';
  let rawLbs = '';
  let rawBxs = '';

  if (isSpecialOrder) {
    const firstCol = cols[0];
    if (['FLOOR', 'WALL', 'TRIM', 'MOSAIC', 'WALL & FLOOR'].includes(firstCol)) {
      sku = cols[1];
      size = cols[2];
      desc = cols[3];
      uom = cols[4];
      rawPrice = cols[5];
      rawPcs = cols[6];
      rawSf = cols[7];
      rawLbs = cols[8];
      rawBxs = cols[9];
    } else {
      sku = cols[1] || cols[0];
      size = cols[2];
      desc = cols[3];
      uom = cols[4];
      rawPrice = cols[5];
      rawPcs = cols[6];
      rawSf = cols[7];
      rawLbs = cols[8];
      rawBxs = cols[9];
    }
  } else {
    if (cols[2] && cols[2].length >= 3 && !cols[2].includes('CARTON')) {
      sku = cols[2];
      size = cols[3];
      desc = cols[4];
      uom = cols[5];
      rawPrice = cols[6];
      rawPcs = cols[7];
      rawSf = cols[8];
      rawLbs = cols[9];
      rawBxs = cols[10];
    } else if (cols[1] && cols[1].length >= 5 && !cols[1].includes('FIELD') && !cols[1].includes('MOSAIC') && !cols[1].includes('BULLNOSE')) {
      sku = cols[1];
      size = cols[2];
      desc = cols[3];
      uom = cols[4];
      rawPrice = cols[5];
      rawPcs = cols[6];
      rawSf = cols[7];
      rawLbs = cols[8];
      rawBxs = cols[9];
    }
  }

  if (!sku) continue;
  const cleanSku = sku.replace(/\*/g, '').replace(/\|/g, '').trim().toUpperCase();
  if (cleanSku === 'SKU' || cleanSku.length < 3) continue;

  const priceVal = parseFloat(String(rawPrice || '').replace(/[$,]/g, '')) || 0;
  const sfVal = parseFloat(String(rawSf || '').replace(/,/g, '')) || 0;
  const pcsVal = parseInt(String(rawPcs || '').replace(/,/g, ''), 10) || 0;
  const bxsVal = parseInt(String(rawBxs || '').replace(/,/g, ''), 10) || 0;
  const lbsVal = parseFloat(String(rawLbs || '').replace(/,/g, '')) || 0;

  if (size && size.toUpperCase() !== 'SIZE') currentSize = size;
  if (priceVal > 0) currentPrice = priceVal;
  if (sfVal > 0) currentSf = sfVal;
  if (pcsVal > 0) currentPcs = pcsVal;
  if (bxsVal > 0) currentBxs = bxsVal;
  if (lbsVal > 0) currentLbs = lbsVal;
  if (uom) currentUom = uom.toUpperCase();

  parsedCsvProducts.set(cleanSku, {
    sku: cleanSku,
    name: desc || `${currentCollection} ${currentSize}`,
    collection: currentCollection,
    size: currentSize || 'Standard',
    uom: currentUom || 'SF',
    cost: parseFloat(currentPrice.toFixed(4)),
    pcs: currentPcs || 1,
    sqftPerBox: currentSf || 15.0,
    lbsPerBox: currentLbs || 50.0,
    boxesPerPallet: currentBxs || 48,
    isSpecialOrder
  });
}

console.log(`Parsed ${parsedCsvProducts.size} unique SKUs from updated Price Book.`);

// 2. Read existing crmProducts.ts
const crmPath = path.join(__dirname, '..', 'src', 'lib', 'crmProducts.ts');
const crmRaw = fs.readFileSync(crmPath, 'utf8');

// Preserve Dune luxury items
const duneRegex = /\{ id:"dune_[^}]+\}/g;
const duneMatches = crmRaw.match(duneRegex) || [];
console.log(`Found ${duneMatches.length} Dune items to preserve.`);

// Read existing Roca items
const existingRocaMap = new Map();
const rocaRegex = /\{ id:"roca_([^"]+)", sku:"([^"]+)", name:(".*?"|null|undefined), collection:"([^"]+)", size:"([^"]+)", costPricePerSqft:([\d\.]+), sellingPricePerSqft:([\d\.]+), sqftPerBox:([\d\.]+), boxesPerPallet:(\d+), category:"([^"]+)", image:"([^"]+)" \}/g;
let m;
while ((m = rocaRegex.exec(crmRaw)) !== null) {
  existingRocaMap.set(m[2].toUpperCase(), {
    id: `roca_${m[1]}`,
    sku: m[2],
    name: JSON.parse(m[3]),
    collection: m[4],
    size: m[5],
    costPricePerSqft: parseFloat(m[6]),
    sellingPricePerSqft: parseFloat(m[7]),
    sqftPerBox: parseFloat(m[8]),
    boxesPerPallet: parseInt(m[9], 10),
    category: m[10],
    image: m[11]
  });
}
console.log(`Loaded ${existingRocaMap.size} existing Roca items from crmProducts.ts.`);

// Image directory map
const imageMap = new Map();
for (const [sku, item] of existingRocaMap.entries()) {
  if (item.image && !item.image.includes('placeholder')) {
    if (!imageMap.has(item.collection)) {
      imageMap.set(item.collection, item.image);
    }
  }
}

// 3. Process items
const finalRocaItems = [];
const processedSkus = new Set();

// First, update or add all SKUs from the updated CSV price book
for (const [sku, csvItem] of parsedCsvProducts.entries()) {
  processedSkus.add(sku);
  const cost = csvItem.cost;
  // Apply standard Roca margin multiplier (1.728)
  const selling = parseFloat((cost * 1.728).toFixed(2));
  
  const existing = existingRocaMap.get(sku);
  const col = csvItem.collection || (existing ? existing.collection : 'ROCA SURFACES');
  const img = (existing && existing.image && !existing.image.includes('placeholder'))
    ? existing.image
    : (imageMap.get(col) || 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1-400x400.jpeg.webp');

  const id = existing ? existing.id : `roca_${sku.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;

  finalRocaItems.push({
    id,
    sku,
    name: csvItem.name || (existing ? existing.name : `${col} ${csvItem.size}`),
    collection: col,
    size: csvItem.size || (existing ? existing.size : 'Standard'),
    costPricePerSqft: cost,
    sellingPricePerSqft: selling,
    sqftPerBox: csvItem.sqftPerBox > 0 ? csvItem.sqftPerBox : (existing ? existing.sqftPerBox : 15.0),
    boxesPerPallet: csvItem.boxesPerPallet > 0 ? csvItem.boxesPerPallet : (existing ? existing.boxesPerPallet : 48),
    category: 'Porcelain & Ceramic',
    image: img
  });
}

// Second, preserve any previous Roca items that might be active in existing quotes
let preservedOldRoca = 0;
for (const [sku, existing] of existingRocaMap.entries()) {
  if (!processedSkus.has(sku)) {
    finalRocaItems.push(existing);
    preservedOldRoca++;
  }
}

console.log(`Final Roca catalog: ${finalRocaItems.length} items (${parsedCsvProducts.size} from updated Price Book, ${preservedOldRoca} preserved from previous catalog).`);

// 4. Update extracted_products.json
const extractedJsonPath = path.join(__dirname, '..', 'src', 'app', 'data', 'extracted_products.json');
const extractedData = finalRocaItems.map(p => ({
  id: p.id,
  sku: p.sku,
  name: p.name,
  collection: p.collection,
  size: p.size,
  uom: 'SF',
  pricePerSqft: p.sellingPricePerSqft,
  pricePerBox: parseFloat((p.sellingPricePerSqft * p.sqftPerBox).toFixed(2)),
  piecesPerBox: 1,
  sqftPerBox: p.sqftPerBox,
  lbsPerBox: 50,
  boxesPerPallet: p.boxesPerPallet,
  category: p.category,
  image: p.image
}));
fs.writeFileSync(extractedJsonPath, JSON.stringify(extractedData, null, 2), 'utf8');
console.log(`Saved ${extractedData.length} items to extracted_products.json.`);

// 5. Generate src/lib/crmProducts.ts
let crmOut = `// AUTO-GENERATED from ROCA USA 2026 LIST & COST Price Books
// sellingPricePerSqft = Official Customer LIST Price (calculated using standard margin system)
// costPricePerSqft = Dealer COST Price from ROCA 2026 Price Book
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

finalRocaItems.forEach(item => {
  crmOut += `    { id:${JSON.stringify(item.id)}, sku:${JSON.stringify(item.sku)}, name:${JSON.stringify(item.name)}, collection:${JSON.stringify(item.collection)}, size:${JSON.stringify(item.size)}, costPricePerSqft:${item.costPricePerSqft}, sellingPricePerSqft:${item.sellingPricePerSqft}, sqftPerBox:${item.sqftPerBox}, boxesPerPallet:${item.boxesPerPallet}, category:${JSON.stringify(item.category)}, image:${JSON.stringify(item.image)} },\n`;
});

duneMatches.forEach(d => {
  crmOut += `    ${d},\n`;
});

crmOut += `];\n`;

fs.writeFileSync(crmPath, crmOut, 'utf8');
console.log(`Successfully updated ${crmPath} with ${finalRocaItems.length} Roca products and ${duneMatches.length} Dune products!`);
