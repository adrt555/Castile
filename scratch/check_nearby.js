const fs = require('fs');
const readline = require('readline');

async function inspectNearbySteps() {
  const fileStream = fs.createReadStream('C:/Users/adrian/.gemini/antigravity/brain/649daba6-c28e-47a1-996c-ce0a995553c3/.system_generated/logs/transcript_full.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('ROCA PRICE BOOK') || line.includes('ABACO ARENA')) {
      const obj = JSON.parse(line);
      console.log('STEP', obj.step_index, obj.source, obj.type, 'len:', obj.content ? obj.content.length : 0);
    }
  }
}
inspectNearbySteps();
