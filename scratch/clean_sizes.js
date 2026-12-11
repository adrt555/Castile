const fs = require('fs');
const path = require('path');

const catalogPath = path.join(__dirname, '..', 'src', 'lib', 'laufenProducts.json');
try {
  const data = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  
  let cleanedCount = 0;
  
  const cleanedData = data.map(p => {
    if (p.id.startsWith('roca_')) {
      let sizeStr = p.size || '';
      
      // Heuristic: keep everything up to the last double quote (inches marker)
      const lastQuoteIdx = sizeStr.lastIndexOf('"');
      if (lastQuoteIdx !== -1) {
        sizeStr = sizeStr.substring(0, lastQuoteIdx + 1).trim();
      }
      
      // Clean up common remaining trailer words if any
      sizeStr = sizeStr
        .replace(/Where to buy/gi, '')
        .replace(/See more/gi, '')
        .replace(/Find store/gi, '')
        .replace(/Add to favorites/gi, '')
        .replace(/Discontinued product/gi, '')
        .trim();
        
      if (sizeStr === "") {
        sizeStr = "Standard";
      }
      
      if (sizeStr !== p.size) {
        cleanedCount++;
        p.size = sizeStr;
        p.sizes = [sizeStr];
      }
    }
    return p;
  });
  
  fs.writeFileSync(catalogPath, JSON.stringify(cleanedData, null, 2), 'utf8');
  console.log(`Successfully cleaned up ${cleanedCount} size strings inside running laufenProducts.json!`);
} catch (err) {
  console.error("Error during size cleaning:", err.message);
}
