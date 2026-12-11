const fs = require('fs');
const p = fs.readFileSync('src/app/data/products.ts', 'utf8');
console.log('Lines in products.ts:', p.split('\n').length);
console.log('Preview products.ts:');
console.log(p.slice(0, 500));
