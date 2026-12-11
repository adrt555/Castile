const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

(async () => {
  console.log("Analyzing product cards...");
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  try {
    await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
    await page.goto("https://www.us.roca.com/products/sinks", { waitUntil: "networkidle2", timeout: 35000 });
    
    const cards = await page.evaluate(() => {
      // Find cards by looking at typical wrappers. Let's find elements that contain the image and see-more links
      // Typically there are div containers. Let's look for all div elements that contain a class name and have a child link containing "?sku="
      const elements = Array.from(document.querySelectorAll('div, li, article'))
        .filter(el => {
          const hasSkuLink = el.querySelector('a[href*="?sku="]');
          // Keep only direct parent cards, not large body containers
          return hasSkuLink && el.querySelectorAll('a[href*="?sku="]').length <= 5;
        });

      return elements.slice(0, 3).map(el => {
        const skuLink = el.querySelector('a[href*="?sku="]');
        const skuUrl = skuLink ? skuLink.href : '';
        const nameText = el.innerText.trim().replace(/\s+/g, ' ');
        const img = el.querySelector('img');
        const imgSrc = img ? img.src : '';
        
        return {
          tagName: el.tagName,
          className: el.className,
          nameText,
          skuUrl,
          imgSrc,
          innerHtml: el.innerHTML.slice(0, 500) // first 500 chars of card
        };
      });
    });
    
    console.log("Found product cards:");
    console.log(JSON.stringify(cards, null, 2));
    
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await browser.close();
  }
})();
