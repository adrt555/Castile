const xlsx = require('xlsx');
const path = require('path');

(async () => {
  const filePath = path.join('C:', 'Users', 'adrian', 'Desktop', 'Castile', '(COST) - ROCA USA 2026 PRICE BOOK I-JAN.xlsx');
  console.log("Loading Excel file:", filePath);
  
  try {
    const workbook = xlsx.readFile(filePath);
    const sheetNames = workbook.SheetNames;
    console.log("Sheet names in workbook:", sheetNames);
    
    // Let's inspect the first sheet and the first 10 rows of data
    for (const sheetName of sheetNames.slice(0, 3)) {
      console.log(`\n--- Sheet: ${sheetName} ---`);
      const sheet = workbook.Sheets[sheetName];
      const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
      console.log(`Total rows: ${rows.length}`);
      console.log("First 15 rows:");
      console.log(rows.slice(0, 15));
    }
    
  } catch (err) {
    console.error("Error reading pricebook:", err);
  }
})();
