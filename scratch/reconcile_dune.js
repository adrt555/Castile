const fs = require('fs');

const d1 = JSON.parse(fs.readFileSync('scratch/extracted_dune.json', 'utf8'));
const d2 = JSON.parse(fs.readFileSync('scratch/dune_products.json', 'utf8'));

console.log('d1 count:', d1.length, 'd2 count:', d2.length);

// Parse d1 objects
const d1Objs = d1.map(str => {
  // convert {id:"dune_188549",...} to object
  const clean = str
    .replace(/([a-zA-Z0-9_]+):/g, '"$1":')
    .replace(/'/g, '"');
  try {
    return JSON.parse(clean);
  } catch(e) {
    return null;
  }
}).filter(Boolean);

console.log('Parsed d1 objects:', d1Objs.length);
const d1Skus = new Set(d1Objs.map(x => x.sku));

// Check if any in d2 are not in d1
d2.forEach(item => {
  if (!d1Skus.has(item.sku)) {
    console.log('In d2 but not in d1:', item.sku, item.name);
    // add to d1Objs with 50% margin (sell = cost * 2)
    d1Objs.push({
      id: item.id,
      sku: item.sku,
      name: item.name,
      collection: item.collection,
      size: item.size,
      costPricePerSqft: item.costPricePerSqft,
      sellingPricePerSqft: parseFloat((item.costPricePerSqft * 2).toFixed(2)),
      sqftPerBox: item.sqftPerBox,
      boxesPerPallet: item.boxesPerPallet,
      category: item.category,
      image: item.image || "https://rocatileusa.com/uploads/2021/07/agadir-400x400.jpg.webp"
    });
  }
});

console.log('Total combined Dune items:', d1Objs.length);
fs.writeFileSync('scratch/final_dune_items.json', JSON.stringify(d1Objs, null, 2), 'utf8');
