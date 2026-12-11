const fs = require('fs');

const f1 = fs.readFileSync('C:/Users/adrian/.gemini/antigravity/brain/649daba6-c28e-47a1-996c-ce0a995553c3/.system_generated/logs/transcript_full.jsonl', 'utf8');
const lines = f1.split('\n');
for (let i = lines.length - 1; i >= Math.max(0, lines.length - 30); i--) {
  if (lines[i].includes('"USER_INPUT"')) {
    const obj = JSON.parse(lines[i]);
    console.log('Line index:', i, 'step:', obj.step_index, 'len:', obj.content ? obj.content.length : 0);
    fs.writeFileSync(`scratch/user_input_${obj.step_index}.txt`, obj.content || '', 'utf8');
  }
}
