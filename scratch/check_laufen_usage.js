const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filepath = path.join(dir, file);
        const stat = fs.statSync(filepath);
        if (stat.isDirectory()) {
            if (file !== 'node_modules' && file !== '.next' && file !== '.git') {
                walk(filepath, callback);
            }
        } else {
            callback(filepath);
        }
    }
}

console.log("Searching for 'laufenProducts' or 'laufenProducts.json' in src...");
walk('src', (filepath) => {
    if (filepath.endsWith('.ts') || filepath.endsWith('.tsx') || filepath.endsWith('.js') || filepath.endsWith('.jsx')) {
        const content = fs.readFileSync(filepath, 'utf8');
        if (content.includes('laufenProducts') || content.includes('laufenProducts.json')) {
            console.log(`- Found in ${filepath}`);
        }
    }
});
