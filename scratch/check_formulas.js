const fs = require('fs');
const content = fs.readFileSync('src/lib/crmProducts.ts', 'utf8');
const lines = content.split('\n');
const diffs = [];
for (const line of lines) {
  const match = line.match(/id:"roca_([^"]+)".*?sku:"([^"]+)".*?costPricePerSqft:\s*([\d\.]+).*?sellingPricePerSqft:\s*([\d\.]+)/);
  if (match) {
    const sku = match[2];
    const cost = parseFloat(match[3]);
    const sell = parseFloat(match[4]);
    
    // Test various formulas
    const f1 = parseFloat((cost * 1.728).toFixed(2));
    const f2 = parseFloat((cost / 0.58).toFixed(2));
    const f3 = parseFloat((cost / 0.5786).toFixed(2));
    
    diffs.push({ sku, cost, sell, f1, f2, f3, matchF1: sell === f1, matchF2: sell === f2, matchF3: sell === f3 });
  }
}
console.log('Total Roca items:', diffs.length);
console.log('Matches f1 (cost * 1.728):', diffs.filter(x => x.matchF1).length);
console.log('Matches f2 (cost / 0.58):', diffs.filter(x => x.matchF2).length);
console.log('Matches f3 (cost / 0.5786):', diffs.filter(x => x.matchF3).length);

// Let's inspect some that didn't match f1
console.log('\nMismatches with f1 (sample 10):');
console.log(diffs.filter(x => !x.matchF1).slice(0, 10));
