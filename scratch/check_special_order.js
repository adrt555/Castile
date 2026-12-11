const fs = require('fs');
const content = fs.readFileSync('src/lib/crmProducts.ts', 'utf8');

const skus = ['FWMR060021', 'FOA3TAW831', 'INC04DO0014A', 'F1S7A60041', 'SUANTHMHBZ'];
for (const sku of skus) {
  const match = content.match(new RegExp(`{[^}]+sku:"${sku}"[^}]+}`));
  console.log(sku, match ? match[0] : 'NOT FOUND');
}
