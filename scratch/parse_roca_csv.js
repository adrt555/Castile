const fs = require('fs');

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

const products = [];

for (let r = 0; r < lines.length; r++) {
  const line = lines[r];
  if (!line || !line.trim()) continue;

  // Check start of actual data (after table of contents)
  if (line.includes('ABACO    - GLAZED PORCELAIN')) {
    inDataSection = true;
  }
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

  if (line.includes('2026 WARRANTY') || line.includes('CUSTOMER SERVICE HOURS')) {
    // End of products section
    break;
  }

  const cols = parseCsvLine(line);

  // Check collection header
  // e.g. ",,ABACO    - GLAZED PORCELAIN,,,,," or ",ABBEY - WHITE BODY CERAMIC,,,,," or " ,DISTRICT - COLOR BODY PORCELAIN,"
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

  // Also check single title headers like ",,CONTOUR,CERAMIC WALL,,,,"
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

  // Header row "SKU, SIZE, SKU DESCRIPTION..."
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
    // In Special order:
    // Format A: FLOOR, SKU, SIZE, DESC, UOM, PRICE, PC, SF, LBS, BXS, SF, LBS
    // Format B: , SKU, SIZE, DESC, UOM, PRICE...
    // Let's determine if cols[0] is tag or empty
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
    // Standard catalog:
    // cols[0]: TAG (FLOOR, WALL, NEW 2026, NEW CODE, etc.)
    // cols[1]: SUBTAG or empty
    // cols[2]: SKU (or if col 2 is empty, it might be in col 1)
    // cols[3]: SIZE
    // cols[4]: SKU DESCRIPTION
    // cols[5]: UOM
    // cols[6]: PRICE
    // cols[7]: PC
    // cols[8]: SF
    // cols[9]: LBS
    // cols[10]: BXS
    
    // Check if col 2 is a SKU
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

  products.push({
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

console.log('Total valid products parsed:', products.length);
console.log('Unique SKUs:', new Set(products.map(p => p.sku)).size);

// Collections summary
const colSummary = {};
products.forEach(p => {
  colSummary[p.collection] = (colSummary[p.collection] || 0) + 1;
});
console.log('Collections count:', Object.keys(colSummary).length);
console.log('Collections:', colSummary);

// Sample check on ALBA, BOREAL, ABACO, SPECIAL ORDER
console.log('\nABACO items:');
console.log(products.filter(p => p.collection === 'ABACO'));

console.log('\nALBA items (sample 3):');
console.log(products.filter(p => p.collection === 'ALBA').slice(0, 3));

console.log('\nBOREAL items:');
console.log(products.filter(p => p.collection === 'BOREAL'));

console.log('\nSPECIAL ORDER items (sample 5):');
console.log(products.filter(p => p.isSpecialOrder).slice(0, 5));
