const fs = require('fs');
const content = fs.readFileSync('src/app/admin/orders/[id]/edit/page.tsx', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
    if (l.includes('Search SKU') || l.includes('skuSearchMap') || l.includes('Searchable SKU')) {
        console.log(`Line ${i+1}: ${l.trim()}`);
    }
});
