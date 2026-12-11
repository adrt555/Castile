const fs = require('fs');

// Load parsed CSV items
const parserScript = fs.readFileSync('scratch/parse_roca_csv.js', 'utf8');
// Let's run parser logic directly
const raw = fs.readFileSync('src/app/data/roca_2026_price_book.csv', 'utf8');
const lines = raw.split(/\r?\n/);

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

const csvProducts = [];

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

  if (size && size.toUpperCase() !== 'SIZE') currentSize = size;
  if (priceVal > 0) currentPrice = priceVal;
  if (sfVal > 0) currentSf = sfVal;
  if (pcsVal > 0) currentPcs = pcsVal;
  if (bxsVal > 0) currentBxs = bxsVal;
  if (uom) currentUom = uom.toUpperCase();

  csvProducts.push({
    sku: cleanSku,
    name: desc || `${currentCollection} ${currentSize}`,
    collection: currentCollection,
    size: currentSize || 'Standard',
    uom: currentUom || 'SF',
    cost: currentPrice,
    pcs: currentPcs || 1,
    sqftPerBox: currentSf || 15.0,
    boxesPerPallet: currentBxs || 48,
    isSpecialOrder
  });
}

// Compare with existing crmProducts.ts
const crmContent = fs.readFileSync('src/lib/crmProducts.ts', 'utf8');
const crmMatches = [...crmContent.matchAll(/\{ id:"([^"]+)", sku:"([^"]+)", name:(".*?"|null|undefined), collection:"([^"]+)", size:"([^"]+)", costPricePerSqft:([\d\.]+), sellingPricePerSqft:([\d\.]+), sqftPerBox:([\d\.]+), boxesPerPallet:(\d+), category:"([^"]+)", image:"([^"]+)"/g)];

const crmMap = new Map();
crmMatches.forEach(m => {
  crmMap.set(m[2].toUpperCase(), {
    id: m[1],
    sku: m[2],
    name: JSON.parse(m[3]),
    collection: m[4],
    size: m[5],
    cost: parseFloat(m[6]),
    selling: parseFloat(m[7]),
    sqftPerBox: parseFloat(m[8]),
    boxesPerPallet: parseInt(m[9], 10),
    category: m[10],
    image: m[11]
  });
});

console.log('Existing items in crmProducts.ts:', crmMap.size);

let alreadyInCrm = 0;
let costChanged = 0;
let newItems = 0;

csvProducts.forEach(p => {
  const existing = crmMap.get(p.sku);
  if (existing) {
    alreadyInCrm++;
    if (Math.abs(existing.cost - p.cost) > 0.001) {
      costChanged++;
    }
  } else {
    newItems++;
  }
});

console.log('CSV items already in CRM:', alreadyInCrm);
console.log('CSV items whose cost changed:', costChanged);
console.log('Brand new items in CSV:', newItems);
