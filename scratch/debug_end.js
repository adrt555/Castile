const fs = require('fs');

const path = 'C:\\Users\\adrian\\.gemini\\antigravity\\brain\\a34c7abb-cb88-445c-b897-fca9dc17f9f8\\.system_generated\\steps\\2677\\content.md';
const content = fs.readFileSync(path, 'utf8');

console.log("File Total Length:", content.length);
console.log("File tail (last 1000 characters):");
console.log("=========================================");
console.log(content.slice(-1000));
console.log("=========================================");
