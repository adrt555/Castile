const XLSX = require('xlsx');
const listPath = 'E:/Download/(LIST) - ROCA USA 2026 PRICE BOOK IV-JAN - 2.xlsx';
const wb = XLSX.readFile(listPath);
console.log('Sheet names in LIST book:', wb.SheetNames);
const ws = wb.Sheets['2026 PRICING'];
const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
console.log('Total rows in 2026 PRICING:', data.length);
for (let i = 0; i < 20; i++) {
  if (data[i] && data[i].length > 0) console.log(data[i]);
}
