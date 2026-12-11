const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

async function generateCatalogPdf() {
    console.log('Launching Puppeteer browser...');
    const catalogDir = path.join(__dirname, '..', 'public', 'catalogs');
    if (!fs.existsSync(catalogDir)) {
        fs.mkdirSync(catalogDir, { recursive: true });
    }

    const outputPath = path.join(catalogDir, 'Castile_Architectural_Catalog_2026.pdf');

    let browser;
    try {
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
        });

        const page = await browser.newPage();
        await page.setViewport({ width: 1440, height: 900 });

        console.log('Navigating to local lookbook view for print...');
        await page.goto('http://localhost:3000/catalogs', {
            waitUntil: 'networkidle0',
            timeout: 60000
        });

        // Click lookbook mode so all collections are rendered
        try {
            await page.evaluate(() => {
                const lookbookBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Continuous View'));
                if (lookbookBtn) lookbookBtn.click();
            });
            await new Promise(r => setTimeout(r, 2000));
        } catch (e) {
            console.log('Mode switch note:', e.message);
        }

        console.log('Generating high-resolution PDF...');
        await page.pdf({
            path: outputPath,
            format: 'A4',
            landscape: true,
            printBackground: true,
            margin: {
                top: '0px',
                right: '0px',
                bottom: '0px',
                left: '0px'
            }
        });

        console.log(`PDF successfully generated at: ${outputPath}`);
    } catch (err) {
        console.error('Error generating PDF:', err);
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

generateCatalogPdf();
