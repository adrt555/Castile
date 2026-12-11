const fs = require('fs');
const file = '.next/server/chunks/ssr/src_lib_crmProducts_ts_618571a0._.js';
const content = fs.readFileSync(file, 'utf8');

const regex = /\{id:"dune_[^"]+",sku:"[^"]+",name:"[^"]+",collection:"[^"]+",size:"[^"]+",costPricePerSqft:[\d\.]+,sellingPricePerSqft:[\d\.]+,sqftPerBox:[\d\.]+,boxesPerPallet:\d+,category:"[^"]+",image:"[^"]+"\}/g;
const matches = content.match(regex) || [];
console.log('Matches with no spaces:', matches.length);

if (matches.length === 0) {
  // Let's try flexible regex
  const regex2 = /\{[\s]*id:\s*"dune_[^}]+category:[^}]+image:[^}]+\}/g;
  const matches2 = content.match(regex2) || [];
  console.log('Matches flexible:', matches2.length);
  if (matches2.length > 0) {
    fs.writeFileSync('scratch/extracted_dune.json', JSON.stringify(matches2, null, 2), 'utf8');
    console.log('Saved to scratch/extracted_dune.json');
    console.log('Sample:', matches2[0]);
  }
} else {
  fs.writeFileSync('scratch/extracted_dune.json', JSON.stringify(matches, null, 2), 'utf8');
  console.log('Saved to scratch/extracted_dune.json');
  console.log('Sample:', matches[0]);
}
