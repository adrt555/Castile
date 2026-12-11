const fs = require('fs');

function searchInFile(filePath) {
    console.log(`\n================ SEARCHING IN ${filePath} ================`);
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
        const lineNum = index + 1;
        if (line.includes('search') || line.includes('productSelect') || line.includes('ProductSelect') || line.includes('Search') || line.includes('findProduct') || line.includes('find') || line.includes('selectProduct')) {
            if (line.trim().length > 0 && !line.trim().startsWith('//') && lineNum % 5 === 0 || line.includes('input') || line.includes('button') || line.includes('filter') || line.includes('Filter') || line.includes('select') || line.includes('Select')) {
                console.log(`Line ${lineNum}: ${line.trim()}`);
            }
        }
    });
}

searchInFile('src/app/admin/orders/new/page.tsx');
