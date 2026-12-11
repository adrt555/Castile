const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

// 1. Load official List Book from E:\Download if available
const listPath = 'E:/Download/(LIST) - ROCA USA 2026 PRICE BOOK IV-JAN - 2.xlsx';
const listMap = new Map();

if (fs.existsSync(listPath)) {
  console.log('Loading official List Price Book:', listPath);
  const wb = XLSX.readFile(listPath);
  ['2026 PRICING', '2026 SPECIAL ORDER PRICING'].forEach(sheetName => {
    const ws = wb.Sheets[sheetName];
    if (!ws) return;
    const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
    const isSpecial = sheetName.includes('SPECIAL ORDER');
    const offset = isSpecial ? -1 : 0;
    for (const row of data) {
      if (!row || row.length === 0) continue;
      const rawSku = String(row[2 + offset] || '').trim();
      const cleanSku = rawSku.replace(/\*/g, '').replace(/\|/g, '').trim().toUpperCase();
      const rawPrice = row[6 + offset];
      let price = 0;
      if (typeof rawPrice === 'number' && rawPrice > 0) price = rawPrice;
      else if (typeof rawPrice === 'string') price = parseFloat(rawPrice.replace(/[$,]/g, '')) || 0;

      if (cleanSku && cleanSku.length >= 4 && price > 0) {
        listMap.set(cleanSku, price);
      }
    }
  });
  console.log(`Loaded ${listMap.size} official List prices.`);
} else {
  console.log('List price book not found on E: drive, will use margin formula for list prices.');
}

// 2. Parse CSV Price Book
const csvPath = path.join(__dirname, '..', 'src', 'app', 'data', 'roca_2026_price_book.csv');
const rawCsv = fs.readFileSync(csvPath, 'utf8');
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

console.log(`Parsed ${parsedCsvProducts.size} unique SKUs from updated CSV.`);

// 3. Image Map from existing assets
const collectionImages = {
  'ABACO': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'ABBEY': 'https://rocatileusa.com/uploads/2019/08/Abbey.jpg',
  'ALASKA': 'https://rocatileusa.com/uploads/2021/07/ehz3-NTv-1.jpeg',
  'ALBA': 'https://rocatileusa.com/uploads/2021/07/ehz3-NTv-1.jpeg',
  'AMBER': 'https://rocatileusa.com/uploads/2025/Roca Collections/Amber/thumbnail-03im0000_Post00-low-resolution-v2-5000h.png',
  'ARTESANO': 'https://rocatileusa.com/uploads/2023/01/artesano.jpg',
  'ATLAS': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoGrafito60x60-1.jpeg',
  'AURA': 'https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg',
  'AVALON': 'https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg',
  'AVENUE': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'BALTIC': 'https://rocatileusa.com/uploads/2025/Roca Collections/Baltic/thumbnail-amb-08-BLATIC-GRANITE.png',
  'BAR TILE': 'https://rocatileusa.com/uploads/2023/03/amb-20-BARTILE.jpg',
  'BATH FIXTURES': 'https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg',
  'BESPOKE': 'https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg',
  'BLOCK': 'https://rocatileusa.com/uploads/2020/09/amb-08-BLOCK-VERDE-2x10-BRIGHT.jpg',
  'BOHEME': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'BOREAL': 'https://rocatileusa.com/uploads/2025/Roca Collections/Amber/thumbnail-03im0000_Post00-low-resolution-v2-5000h.png',
  'BRICKELL': 'https://rocatileusa.com/uploads/2020/01/brickell.jpg',
  'CALACATA GOLD': 'https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg',
  'CALACATTA ORO': 'https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg',
  'CASABLANCA': 'https://rocatileusa.com/uploads/2020/09/amb-08-CASABLANCA-HERITAGE-8x8.jpg',
  'CC MOSAICS': 'https://rocatileusa.com/uploads/2020/09/amb-08-CC-MOSAICS-HEXAGON-2x2.jpg',
  'CC MOSAICS PLUS+': 'https://rocatileusa.com/uploads/2020/09/amb-08-CC-MOSAICS-HEXAGON-2x2.jpg',
  'CC PORCELAIN': 'https://rocatileusa.com/uploads/2020/09/amb-08-CC-MOSAICS-HEXAGON-2x2.jpg',
  'CC TEXTURES': 'https://rocatileusa.com/uploads/2020/09/amb-08-COLOR-COLLECTION-WHITE-ICE-3x6.jpg',
  'COLONIAL': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'COLOR COLLECTION': 'https://rocatileusa.com/uploads/2020/09/amb-08-COLOR-COLLECTION-WHITE-ICE-3x6.jpg',
  'CONTOUR': 'https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg',
  'CRYSTAL': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'DOLCE + VITA': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'DOWNTOWN': 'https://rocatileusa.com/uploads/2020/09/amb-08-DOWNTOWN-GREY-12x24.jpg',
  'ESSENCE': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'EVERGLADE': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'FEATHERS': 'https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg',
  'FLOW': 'https://rocatileusa.com/uploads/2021/09/amb-08-FLOW-VELVET-PINK-3x12.jpg',
  'JEWELS': 'https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg',
  'JOY': 'https://rocatileusa.com/uploads/2021/09/amb-08-FLOW-VELVET-PINK-3x12.jpg',
  'JUNE': 'https://rocatileusa.com/uploads/2025/June/thumbnail-AMBIENTE_HD_Suite-June-Grafito-30x90,2-R_Block-Flower-Acero-20x20.png',
  'LAGOM': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'LASSA': 'https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg',
  'LEGEND': 'https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg',
  'LIMESTONE': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'LITHOLOGY EDITION': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'LIVERPOOL': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'LUX': 'https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg',
  'MAGNOLIA': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'MAIOLICA': 'https://rocatileusa.com/uploads/2020/09/amb-08-MAIOLICA-WHITE-3x12.jpg',
  'MARBLE DOLOMITA': 'https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg',
  'MARBLE LINCOLN': 'https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg',
  'NOLITA': 'https://rocatileusa.com/uploads/2020/09/amb-08-NOLITA-BLANCO-12x24.jpg',
  'NORDICO': 'https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg',
  'ORIGIN': 'https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg',
  'PANAMA': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'PRO': 'https://rocatileusa.com/uploads/2020/09/amb-08-PRO-CEMENT-12x24.jpg',
  'PRO MAX': 'https://rocatileusa.com/uploads/2020/09/amb-08-PRO-CEMENT-12x24.jpg',
  'RIVIERE': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'ROCKART': 'https://rocatileusa.com/uploads/2020/09/amb-08-CC-MOSAICS-HEXAGON-2x2.jpg',
  'ROCKART II': 'https://rocatileusa.com/uploads/2020/09/amb-08-CC-MOSAICS-HEXAGON-2x2.jpg',
  'SAVOY': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'SCANDIA': 'https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg',
  'SERENA': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'SIENNA': 'https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg',
  'SLABS': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'XL SLABS': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'ST. TROPEZ': 'https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg',
  'STATUARY': 'https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg',
  'STATUARY WALL': 'https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg',
  'STONE BASEL': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'TAJ MAHAL': 'https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg',
  'TEGEL': 'https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg',
  'TERRANOVA': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'TREVI': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'ZELLIGE': 'https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg',
  'ZEN': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg',
  'ZEN STONE': 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg'
};

// 4. Build Roca CRM items
const finalRocaItems = [];

for (const [sku, csvItem] of parsedCsvProducts.entries()) {
  const cost = csvItem.cost;
  // If official list book has a price strictly greater than cost * 1.1, use it; otherwise use standard margin multiplier (1.728)
  const listPrice = listMap.get(sku);
  const selling = (listPrice && listPrice > cost * 1.1) 
    ? listPrice 
    : parseFloat((cost * 1.728).toFixed(2));

  const col = csvItem.collection || 'ROCA SURFACES';
  const img = collectionImages[col] || 'https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1-400x400.jpeg.webp';
  const id = `roca_${sku.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;

  finalRocaItems.push({
    id,
    sku,
    name: csvItem.name,
    collection: col,
    size: csvItem.size,
    costPricePerSqft: cost,
    sellingPricePerSqft: selling,
    sqftPerBox: csvItem.sqftPerBox || 15.0,
    boxesPerPallet: csvItem.boxesPerPallet || 48,
    category: 'Porcelain & Ceramic',
    image: img
  });
}

// 5. Load Dune products from scratch/final_dune_items.json
const duneItems = JSON.parse(fs.readFileSync('scratch/final_dune_items.json', 'utf8'));
console.log(`Loaded ${duneItems.length} Dune items.`);

// 6. Write src/app/data/extracted_products.json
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

// 7. Write src/lib/crmProducts.ts
const crmPath = path.join(__dirname, '..', 'src', 'lib', 'crmProducts.ts');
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

duneItems.forEach(item => {
  crmOut += `    { id:${JSON.stringify(item.id)}, sku:${JSON.stringify(item.sku)}, name:${JSON.stringify(item.name)}, collection:${JSON.stringify(item.collection)}, size:${JSON.stringify(item.size)}, costPricePerSqft:${item.costPricePerSqft}, sellingPricePerSqft:${item.sellingPricePerSqft}, sqftPerBox:${item.sqftPerBox}, boxesPerPallet:${item.boxesPerPallet}, category:${JSON.stringify(item.category)}, image:${JSON.stringify(item.image)} },\n`;
});

crmOut += `];\n`;

fs.writeFileSync(crmPath, crmOut, 'utf8');
console.log(`Successfully generated crmProducts.ts with ${finalRocaItems.length} Roca products and ${duneItems.length} Dune products! (Total: ${finalRocaItems.length + duneItems.length})`);
