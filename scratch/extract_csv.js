const fs = require('fs');
const readline = require('readline');

async function extractUserCsv() {
  const fileStream = fs.createReadStream('C:/Users/adrian/.gemini/antigravity/brain/649daba6-c28e-47a1-996c-ce0a995553c3/.system_generated/logs/transcript_full.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('"USER_INPUT"') && line.includes('update the cost and add the new items')) {
      const obj = JSON.parse(line);
      const rawText = obj.content;
      // Extract everything after </USER_SETTINGS_CHANGE>
      const parts = rawText.split('</USER_SETTINGS_CHANGE>');
      const csvContent = parts.length > 1 ? parts[1].trim() : rawText;
      fs.writeFileSync('scratch/roca_price_book_2026.csv', csvContent, 'utf8');
      console.log('Successfully saved scratch/roca_price_book_2026.csv! Size:', csvContent.length, 'bytes');
      return;
    }
  }
}
extractUserCsv();
