const XLSX = require('xlsx');
const costPath = 'E:/Download/(COST) - ROCA USA 2026 PRICE BOOK I-JAN.xlsx';
const wb = XLSX.readFile(costPath);
console.log('Sheet names in COST book:', wb.SheetNames);
const ws = wb.Sheets['2026 PRICING'];
const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
console.log('Total rows in 2026 PRICING:', data.length);
for (let i = 0; i < 20; i++) {
  if (data[i] && data[i].length > 0) console.log(data[i]);
}
