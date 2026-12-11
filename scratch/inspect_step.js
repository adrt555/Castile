const fs = require('fs');
const readline = require('readline');

async function inspectStep869() {
  const fileStream = fs.createReadStream('C:/Users/adrian/.gemini/antigravity/brain/649daba6-c28e-47a1-996c-ce0a995553c3/.system_generated/logs/transcript_full.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('"USER_INPUT"') && line.includes('update the cost and add the new items')) {
      const obj = JSON.parse(line);
      console.log('Keys:', Object.keys(obj));
      console.log('Content type:', typeof obj.content);
      console.log('Content preview:', obj.content.slice(0, 300));
      console.log('Content length:', obj.content.length);
      fs.writeFileSync('scratch/step869_raw.txt', obj.content, 'utf8');
      return;
    }
  }
}
inspectStep869();
