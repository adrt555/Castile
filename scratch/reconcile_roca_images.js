const fs = require('fs');
const path = require('path');

const crmProductsPath = 'src/lib/crmProducts.ts';
const extractedProductsPath = 'extracted_products.json';

function run() {
  const crmContent = fs.readFileSync(crmProductsPath, 'utf8');
  const extractedData = JSON.parse(fs.readFileSync(extractedProductsPath, 'utf8'));

  console.log(`Loaded ${extractedData.length} extracted products with image links.`);

  // Map of sku -> image URL from extracted products
  const imageMap = {};
  extractedData.forEach(item => {
    if (item.sku && item.image && !item.image.includes('placeholder')) {
      imageMap[item.sku.toUpperCase().trim()] = item.image;
    }
  });

  console.log(`Found ${Object.keys(imageMap).length} unique real SKU images in extracted_products.json.`);

  // Read the crmProducts.ts array block
  // We want to replace the `image:"/products/placeholder.jpg"` in the crmProducts array with real URLs
  let matched = 0;
  let unmatched = 0;

  // Let's parse the lines in crmProducts.ts and match SKUs
  const lines = crmContent.split('\n');
  const updatedLines = lines.map(line => {
    if (line.includes('sku:"') && line.includes('image:"/products/placeholder.jpg"')) {
      const skuMatch = line.match(/sku:"([^"]+)"/);
      if (skuMatch) {
        const sku = skuMatch[1].toUpperCase().trim();
        if (imageMap[sku]) {
          matched++;
          return line.replace('image:"/products/placeholder.jpg"', `image:"${imageMap[sku]}"`);
        }
      }
      unmatched++;
    }
    return line;
  });

  console.log(`Matched SKUs: ${matched}`);
  console.log(`Unmatched SKUs remaining with placeholders: ${unmatched}`);

  if (matched > 0) {
    fs.writeFileSync(crmProductsPath, updatedLines.join('\n'), 'utf8');
    console.log(`Successfully updated ${crmProductsPath} with ${matched} real web image URLs!`);
  }
}

run();
