const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

(async () => {
  console.log("Exploring https://www.us.roca.com/products/sinks ...");
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  try {
    await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
    await page.goto("https://www.us.roca.com/products/sinks", { waitUntil: "networkidle2", timeout: 35000 });
    
    // Dump some details about the page structure
    const pageData = await page.evaluate(() => {
      // Let's find some typical product classes or selectors.
      // E.g. .product, .product-item, .card, etc.
      // We will look for elements containing links with "/products/" and see what classes they have.
      const sampleProducts = Array.from(document.querySelectorAll('a'))
        .filter(a => a.href && a.href.includes('/products/') && a.href !== window.location.href && !a.href.includes('brochures'))
        .map(a => {
          // Let's traverse up to see if there's a card container
          let parent = a.parentElement;
          let containerClasses = [];
          for (let i = 0; i < 4; i++) {
            if (parent) {
              if (parent.className) containerClasses.push(parent.className);
              parent = parent.parentElement;
            }
          }
          return {
            text: a.innerText.trim(),
            href: a.href,
            containerClasses
          };
        });

      // Let's count how many images exist on the page
      const images = Array.from(document.querySelectorAll('img')).map(img => ({
        src: img.src,
        alt: img.alt,
        class: img.className
      }));

      // Let's see if there is any pagination element
      const pagination = Array.from(document.querySelectorAll('a, li, div'))
        .filter(el => {
          const txt = el.innerText || '';
          return txt.includes('Next') || txt.includes('Previous') || /^\d+$/.test(txt.trim());
        })
        .map(el => ({
          tag: el.tagName,
          text: (el.innerText || '').trim().slice(0, 50),
          className: el.className
        }));

      // Let's check for any specific elements like price, sku, reference number
      const textSnippets = Array.from(document.querySelectorAll('p, span, div, h2, h3, h4'))
        .filter(el => {
          const txt = el.innerText || '';
          return txt.includes('Ref.') || txt.includes('SKU') || txt.includes('$') || /^\d{9,12}/.test(txt.trim());
        })
        .map(el => ({
          tag: el.tagName,
          text: (el.innerText || '').trim().slice(0, 100),
          className: el.className
        }));

      return {
        title: document.title,
        htmlLength: document.documentElement.outerHTML.length,
        sampleProducts: sampleProducts.slice(0, 15),
        imagesCount: images.length,
        sampleImages: images.slice(0, 15),
        pagination: pagination.slice(0, 15),
        textSnippets: textSnippets.slice(0, 20)
      };
    });
    
    console.log("Page data retrieved:");
    console.log(JSON.stringify(pageData, null, 2));
    
  } catch (err) {
    console.error("Error during exploration:", err);
  } finally {
    await browser.close();
  }
})();
