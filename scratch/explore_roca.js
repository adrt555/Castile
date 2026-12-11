const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

(async () => {
  console.log("Opening browser to explore https://www.us.roca.com/ ...");
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  try {
    // Set user agent
    await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
    
    await page.goto("https://www.us.roca.com/", { waitUntil: "domcontentloaded", timeout: 30000 });
    
    const title = await page.title();
    console.log("Page Title:", title);
    
    // Extract links that match products or categories
    const links = await page.evaluate(() => {
      const anchors = Array.from(document.querySelectorAll('a'));
      return anchors.map(a => ({
        text: a.innerText.trim(),
        href: a.href
      })).filter(a => a.href && (a.href.includes('/products/') || a.href.includes('/product/')));
    });
    
    console.log("Found product-related links:", links.length);
    console.log("Sample links:");
    console.log(links.slice(0, 40));
    
  } catch (err) {
    console.error("Error during exploration:", err);
  } finally {
    await browser.close();
  }
})();
