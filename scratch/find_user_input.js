const fs = require('fs');
const readline = require('readline');

async function searchUserInputs() {
  const fileStream = fs.createReadStream('C:/Users/adrian/.gemini/antigravity/brain/649daba6-c28e-47a1-996c-ce0a995553c3/.system_generated/logs/transcript_full.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('"USER_INPUT"') && (line.includes('margin') || line.includes('retail'))) {
      const obj = JSON.parse(line);
      console.log('STEP', obj.step_index, ':', obj.content);
    }
  }
}
searchUserInputs();
