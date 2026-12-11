const xlsx = require('xlsx');
const path = require('path');

(() => {
  const filePath = path.join('C:', 'Users', 'adrian', 'Desktop', 'Castile', '(COST) - ROCA USA 2026 PRICE BOOK I-JAN.xlsx');
  console.log("Loading Excel file to search for Bath Fixtures...");
  
  try {
    const workbook = xlsx.readFile(filePath);
    
    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
      
      console.log(`Checking Sheet: ${sheetName}...`);
      
      // Let's search for rows that contain "BATH FIXTURES" or similar keywords
      rows.forEach((row, idx) => {
        const rowStr = JSON.stringify(row);
        if (rowStr.toUpperCase().includes("BATH FIX") || rowStr.toUpperCase().includes("SANITARY") || rowStr.toUpperCase().includes("TOILET") || rowStr.toUpperCase().includes("SINK") || rowStr.toUpperCase().includes("FAUCET")) {
          console.log(`[Line ${idx + 1}]:`, row);
        }
      });
    }
  } catch (err) {
    console.error("Error searching pricebook:", err);
  }
})();
