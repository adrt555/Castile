const fs = require('fs');
const content = fs.readFileSync('src/app/admin/orders/new/page.tsx', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
    if (l.includes('setProducts')) {
        console.log(`Line ${i+1}: ${l.trim()}`);
    }
});
