const fs = require('fs');
const readline = require('readline');

async function searchTranscript() {
  const fileStream = fs.createReadStream('C:/Users/adrian/.gemini/antigravity/brain/649daba6-c28e-47a1-996c-ce0a995553c3/.system_generated/logs/transcript_full.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  let found = false;
  let counter = 0;
  for await (const line of rl) {
    if (line.includes('change the retail prices to have 50% margin')) {
      found = true;
      console.log('FOUND USER PROMPT:');
      console.log(line.slice(0, 300));
      counter = 5;
    } else if (found && counter > 0) {
      console.log(`NEXT STEP (${counter}):`);
      console.log(line.slice(0, 400));
      counter--;
    }
  }
}
searchTranscript();
