const fs = require('fs');
const content = fs.readFileSync('src/lib/crmProducts.ts', 'utf8');

const skus = ['FWM0A57371', 'FWM0A57021', 'FWM0A54371', 'FWM0A54021', 'FN80H6O831', 'FN80C6O831'];
for (const sku of skus) {
  const match = content.match(new RegExp(`{[^}]+sku:"${sku}"[^}]+}`));
  console.log(sku, match ? match[0] : 'NOT FOUND');
}
