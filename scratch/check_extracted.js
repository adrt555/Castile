const fs = require('fs');
const ext = JSON.parse(fs.readFileSync('src/app/data/extracted_products.json', 'utf8'));
console.log('Total extracted_products:', ext.length);
console.log('Sample extracted_products (first 5):');
console.log(ext.slice(0, 5));
