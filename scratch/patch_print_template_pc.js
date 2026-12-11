const fs = require('fs');
const path = require('path');

const templatePath = path.join(__dirname, '..', 'src', 'app', 'admin', 'orders', 'QuotePrintTemplate.tsx');

try {
  let content = fs.readFileSync(templatePath, 'utf8');
  
  // Replace 'pieces' with 'PC' inside our QuotePrintTemplate.tsx patches
  content = content
    .split('QTY (pieces)').join('QTY (PC)')
    .split('QTY (SQFT / pieces)').join('QTY (SQFT / PC)')
    .split("? 'pieces' :").join("? 'PC' :");
    
  fs.writeFileSync(templatePath, content, 'utf8');
  console.log("QuotePrintTemplate.tsx successfully updated from 'pieces' to 'PC'!");
  
} catch (err) {
  console.error("Error patching QuotePrintTemplate.tsx:", err.message);
}
