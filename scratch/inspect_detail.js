const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

(async () => {
  console.log("Analyzing product detail page...");
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  try {
    await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
    
    const detailUrl = "https://www.us.roca.com/products/solid-surface-top-washbasin-2W8038...?sku=A2W8038000";
    await page.goto(detailUrl, { waitUntil: "networkidle2", timeout: 35000 });
    
    const pageDetails = await page.evaluate(() => {
      const bodyText = document.body.innerText;
      
      // Look for price or reference or collection
      const hasDollar = bodyText.includes('$');
      const textMatches = bodyText.match(/\b\d+([.,]\d{2})?\s*(USD|\$)/gi) || [];
      
      // Let's get description text. Usually it's in a specific class or paragraph
      // Let's look for paragraphs or elements with product description or features
      const paragraphs = Array.from(document.querySelectorAll('p, div.description, div.features, div.tech-specs'))
        .slice(0, 15)
        .map(el => ({
          className: el.className,
          text: el.innerText.trim().replace(/\s+/g, ' ').slice(0, 200)
        }));
        
      return {
        title: document.title,
        hasDollar,
        textMatches,
        paragraphs
      };
    });
    
    console.log("Product detail details:");
    console.log(JSON.stringify(pageDetails, null, 2));
    
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await browser.close();
  }
})();
