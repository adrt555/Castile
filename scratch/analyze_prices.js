const fs = require('fs');
const content = fs.readFileSync('src/lib/crmProducts.ts', 'utf8');
const lines = content.split('\n');
const items2 = [];
const items173 = [];
for (const line of lines) {
  const match = line.match(/id:"([^"]+)".*?collection:"([^"]+)".*?costPricePerSqft:\s*([\d\.]+).*?sellingPricePerSqft:\s*([\d\.]+)/);
  if (match) {
    const id = match[1];
    const collection = match[2];
    const cost = parseFloat(match[3]);
    const sell = parseFloat(match[4]);
    const r = (sell / cost).toFixed(2);
    if (r === '2.00') items2.push({ id, collection, cost, sell });
    else if (r === '1.73') items173.push({ id, collection, cost, sell });
  }
}
console.log('Items with 2.00 (sample 15):');
console.log(items2.slice(0, 15));
console.log('Collections with 2.00:');
const colls2 = [...new Set(items2.map(x => x.collection))];
console.log(colls2);
console.log('\nItems with 1.73 (sample 10):');
console.log(items173.slice(0, 10));
console.log('Collections with 1.73 (sample 10):');
const colls173 = [...new Set(items173.map(x => x.collection))];
console.log(colls173.slice(0, 10));
