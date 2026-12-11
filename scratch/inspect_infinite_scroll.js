const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

(async () => {
  console.log("Checking for infinite scroll or show more button...");
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  try {
    await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
    await page.goto("https://www.us.roca.com/products/sinks", { waitUntil: "networkidle2", timeout: 35000 });
    
    // Count initial product cards
    let cardCount = await page.evaluate(() => document.querySelectorAll('.product-card').length);
    console.log(`Initial product card count: ${cardCount}`);
    
    // Check if there are buttons with classes like 'btn-more', 'show-more', or 'ver-mas'
    const moreButtons = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('button, a'))
        .filter(el => {
          const text = (el.innerText || '').toLowerCase();
          const id = (el.id || '').toLowerCase();
          const cls = (el.className || '').toLowerCase();
          return text.includes('more') || text.includes('load') || text.includes('ver') || text.includes('show') || cls.includes('more') || cls.includes('load') || id.includes('more') || id.includes('load');
        })
        .map(el => ({
          tag: el.tagName,
          text: el.innerText.trim(),
          className: el.className,
          id: el.id
        }));
    });
    console.log("Found potential 'load more' elements:", moreButtons);
    
    // Let's try scrolling to the bottom and see if the count increases
    console.log("Scrolling down to check for infinite scroll...");
    await page.evaluate(async () => {
      await new Promise((resolve) => {
        let totalHeight = 0;
        const distance = 100;
        const timer = setInterval(() => {
          const scrollHeight = document.body.scrollHeight;
          window.scrollBy(0, distance);
          totalHeight += distance;

          if (totalHeight >= scrollHeight - window.innerHeight) {
            clearInterval(timer);
            resolve();
          }
        }, 100);
      });
    });
    
    // Wait a bit for potential requests to finish
    await new Promise(r => setTimeout(r, 4000));
    
    cardCount = await page.evaluate(() => document.querySelectorAll('.product-card').length);
    console.log(`After scroll, product card count: ${cardCount}`);
    
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await browser.close();
  }
})();
