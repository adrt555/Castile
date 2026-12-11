const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

(async () => {
  console.log("Analyzing Sinks pagination...");
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  try {
    await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
    await page.goto("https://www.us.roca.com/products/sinks", { waitUntil: "networkidle2", timeout: 35000 });
    
    const paginationHtml = await page.evaluate(() => {
      // Find elements related to pagination. Usually there are elements with 'pagination' classes
      // or button or links with next/prev
      const selectors = ['.pagination', '.page-links', '.pager', '.slider-foot', '.row-flex'];
      const found = [];
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (el) {
          found.push({
            selector: sel,
            className: el.className,
            html: el.outerHTML,
            text: el.innerText.trim().replace(/\s+/g, ' ')
          });
        }
      }
      
      // Let's also look for all buttons or links inside elements that contain pagination-like classes
      const allLinks = Array.from(document.querySelectorAll('a, button'))
        .filter(el => {
          const txt = el.innerText || '';
          const cls = el.className || '';
          return txt.includes('Next') || txt.includes('Prev') || cls.includes('page') || cls.includes('next');
        })
        .map(el => ({
          tagName: el.tagName,
          text: el.innerText.trim(),
          className: el.className,
          href: el.href || '',
          html: el.outerHTML
        }));
        
      return {
        found,
        allLinks: allLinks.slice(0, 20)
      };
    });
    
    console.log("Pagination info:");
    console.log(JSON.stringify(paginationHtml, null, 2));
    
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await browser.close();
  }
})();
