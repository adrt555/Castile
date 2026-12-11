const fs = require('fs');
const crm = fs.readFileSync('src/lib/crmProducts.ts', 'utf8');

const checkSkus = [
  'FWM0A57371',
  'FN80H6O831',
  'FN80C6O831',
  'FN8A0AW371',
  'UALBABI12AV',
  'UBOREAL612E',
  'FOA3TAW831',
  'FWMR060021',
  '188549'
];

for (const sku of checkSkus) {
  const match = crm.match(new RegExp(`\\{[^}]*sku:"${sku}"[^}]*\\}`));
  if (match) {
    console.log('OK:', match[0]);
  } else {
    console.error('MISSING:', sku);
  }
}
