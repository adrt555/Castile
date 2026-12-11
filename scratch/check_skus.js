const fs = require('fs');

const data = JSON.parse(fs.readFileSync('src/lib/bathonomyProducts.json', 'utf8'));

let realSkus = 0;
let fallbackSkus = 0;
const examples = [];

data.forEach(item => {
  if (item.sku.startsWith('BATH-')) {
    fallbackSkus++;
    if (examples.length < 10) examples.push(item);
  } else {
    realSkus++;
  }
});

console.log("Total products:", data.length);
console.log("Real SKUs:", realSkus);
console.log("Fallback SKUs:", fallbackSkus);
if (fallbackSkus > 0) {
  console.log("\nExamples of fallback SKUs:");
  console.log(JSON.stringify(examples, null, 2));
}
