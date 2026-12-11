const fs = require('fs');

const file = 'C:/Users/adrian/.gemini/antigravity/brain/649daba6-c28e-47a1-996c-ce0a995553c3/.system_generated/logs/chunks/transcript_full/00000025.jsonl';
const content = fs.readFileSync(file, 'utf8');
const lines = content.split('\n');
console.log('Lines in chunk 25:', lines.length);
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('2026 ROCA PRICE BOOK')) {
    console.log('Found at line', i);
    const obj = JSON.parse(lines[i]);
    console.log('step_index:', obj.step_index, 'type:', obj.type, 'len:', obj.content ? obj.content.length : 0);
    // If it's the raw text or tool call or whatever, let's inspect
    fs.writeFileSync('scratch/chunk25_entry.json', JSON.stringify(obj, null, 2), 'utf8');
  }
}
