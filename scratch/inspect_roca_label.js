const xlsx = require('xlsx');
const path = require('path');

(() => {
  const filePath = path.join('C:', 'Users', 'adrian', 'Desktop', 'Castile', 'ROCA LABEL SKU.xlsx');
  console.log("Loading Excel file:", filePath);
  
  try {
    const workbook = xlsx.readFile(filePath);
    const sheetNames = workbook.SheetNames;
    console.log("Sheet names in workbook:", sheetNames);
    
    for (const sheetName of sheetNames) {
      console.log(`\n--- Sheet: ${sheetName} ---`);
      const sheet = workbook.Sheets[sheetName];
      const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
      console.log(`Total rows: ${rows.length}`);
      console.log("First 15 rows:");
      console.log(rows.slice(0, 15));
    }
  } catch (err) {
    console.error("Error reading file:", err);
  }
})();
