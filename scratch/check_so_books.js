const XLSX = require('xlsx');
const listWb = XLSX.readFile('E:/Download/(LIST) - ROCA USA 2026 PRICE BOOK IV-JAN - 2.xlsx');
const costWb = XLSX.readFile('E:/Download/(COST) - ROCA USA 2026 PRICE BOOK I-JAN.xlsx');

const lWs = listWb.Sheets['2026 SPECIAL ORDER PRICING'];
const cWs = costWb.Sheets['2026 SPECIAL ORDER PRICING'];

const lData = XLSX.utils.sheet_to_json(lWs, { header: 1 });
const cData = XLSX.utils.sheet_to_json(cWs, { header: 1 });

console.log('List Special Order row 0-5:');
for (let i = 0; i < 5; i++) console.log(lData[i]);

console.log('\nCost Special Order row 0-5:');
for (let i = 0; i < 5; i++) console.log(cData[i]);
