const fs = require('fs');

const data = JSON.parse(fs.readFileSync('src/lib/bathonomyProducts.json', 'utf8'));

const skuToFind = 'COF.SET.DEV.08.01.BR.PCH';
const match = data.find(item => item.sku.toUpperCase() === skuToFind.toUpperCase());

if (match) {
  console.log("Found match in catalog:");
  console.log(JSON.stringify(match, null, 2));
} else {
  console.log(`SKU ${skuToFind} not found!`);
  // Print some similar ones
  const prefix = skuToFind.slice(0, 11);
  const similars = data.filter(item => item.sku.toUpperCase().includes(prefix));
  console.log(`Found ${similars.length} similar items with prefix ${prefix}:`);
  similars.slice(0, 5).forEach(item => console.log(`- ${item.sku}: ${item.name}`));
}
