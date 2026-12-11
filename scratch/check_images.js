const fs = require('fs');

const crmContent = fs.readFileSync('src/lib/crmProducts.ts', 'utf8');
const collectionImages = {};

const regex = /collection:"([^"]+)".*?image:"([^"]+)"/g;
let match;
while ((match = regex.exec(crmContent)) !== null) {
  const col = match[1];
  const img = match[2];
  if (!collectionImages[col] && img && !img.includes('placeholder')) {
    collectionImages[col] = img;
  }
}

console.log('Known collection images:', Object.keys(collectionImages).length);
console.log('Sample collection images:', Object.entries(collectionImages).slice(0, 10));

// Check faces or projects files in data
const faces = fs.existsSync('src/app/data/collection_color_faces.json') 
  ? JSON.parse(fs.readFileSync('src/app/data/collection_color_faces.json', 'utf8'))
  : {};
console.log('Collection color faces count:', Object.keys(faces).length);
