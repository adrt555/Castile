const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

(async () => {
  console.log("Analyzing links on Sinks page...");
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  try {
    await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
    await page.goto("https://www.us.roca.com/products/sinks", { waitUntil: "networkidle2", timeout: 35000 });
    
    // Let's get all links and filter them
    const links = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('a'))
        .map(a => ({
          text: a.innerText.trim().replace(/\s+/g, ' '),
          href: a.href,
          class: a.className
        }));
    });
    
    console.log("Total links found:", links.length);
    
    // Filter product detail pages
    const productDetailLinks = links.filter(l => {
      // Product detail pages usually have the SKU or a long name at the end
      const parts = l.href.split('/');
      const lastPart = parts[parts.length - 1] || '';
      return l.href.includes('/products/') && lastPart.match(/-\d+/);
    });
    
    console.log("\nProduct Detail Links:", productDetailLinks.length);
    console.log(productDetailLinks.slice(0, 30));
    
    // Let's filter out other /products/ links
    const categoryOrOtherLinks = links.filter(l => l.href.includes('/products/') && !productDetailLinks.includes(l));
    console.log("\nOther /products/ Links:", categoryOrOtherLinks.length);
    console.log(categoryOrOtherLinks.slice(0, 30));
    
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await browser.close();
  }
})();
