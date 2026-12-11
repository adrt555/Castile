const XLSX = require('xlsx');
const listPath = 'E:/Download/(LIST) - ROCA USA 2026 PRICE BOOK IV-JAN - 2.xlsx';
const wb = XLSX.readFile(listPath);

const listMap = new Map();
['2026 PRICING', '2026 SPECIAL ORDER PRICING'].forEach(sheetName => {
  const ws = wb.Sheets[sheetName];
  if (!ws) return;
  const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
  const isSpecial = sheetName.includes('SPECIAL ORDER');
  const offset = isSpecial ? -1 : 0;
  for (const row of data) {
    if (!row || row.length === 0) continue;
    const sku = String(row[2 + offset] || '').replace(/\*/g, '').replace(/\|/g, '').trim().toUpperCase();
    const price = parseFloat(row[6 + offset]) || 0;
    if (sku && sku.length >= 4 && price > 0) {
      listMap.set(sku, price);
    }
  }
});

console.log('List map size:', listMap.size);

// Check our parsed products against listMap
const { execSync } = require('child_process');
// Let's import the parsed items logic
const fs = require('fs');
const raw = fs.readFileSync('src/app/data/roca_2026_price_book.csv', 'utf8');

// Check ABACO FWM0A57371
console.log('FWM0A57371 in list book?', listMap.get('FWM0A57371'));
console.log('FWM7M57371 in list book?', listMap.get('FWM7M57371'));
console.log('UALBABI12AV in list book?', listMap.get('UALBABI12AV'));
console.log('UAMBER1220V in list book?', listMap.get('UAMBER1220V'));
console.log('FOA3TAW831 in list book?', listMap.get('FOA3TAW831'));
