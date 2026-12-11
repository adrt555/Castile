const fs = require('fs');

const f = fs.readFileSync('C:/Users/adrian/.gemini/antigravity/brain/649daba6-c28e-47a1-996c-ce0a995553c3/.system_generated/logs/transcript_full.jsonl', 'utf8');
const lines = f.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('2026 ROCA PRICE BOOK')) {
    try {
      const obj = JSON.parse(lines[i]);
      console.log('Line', i, 'step_index:', obj.step_index, 'type:', obj.type, 'keys:', Object.keys(obj));
    } catch(e) {
      console.log('Line', i, 'not json or parse error');
    }
  }
}
