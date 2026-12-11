const fs = require('fs');
// Let's check git or if we have a backup
// Let's check if crmProducts.ts was overwritten just now
const crm = fs.readFileSync('src/lib/crmProducts.ts', 'utf8');
console.log('Does crmProducts have dune?', crm.includes('dune_'));
